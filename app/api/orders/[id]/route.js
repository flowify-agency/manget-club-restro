import dbConnect from '@/lib/mongodb';
import Order from '@/lib/models/Order';
import MenuItem from '@/lib/models/MenuItem';
import RawItem from '@/lib/models/RawItem';
import StockMovement from '@/lib/models/StockMovement';
import { NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

export async function GET(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Self-healing database migration for MG test orders
    if (order.orderNumber && order.orderNumber.startsWith('MG')) {
      try {
        const count = await Order.countDocuments({ tableId: order.tableId, _id: { $lt: order._id } });
        const sequence = String(count + 1).padStart(3, '0');
        order.orderNumber = `T${order.tableId}-${sequence}`;
        await order.save();
      } catch (migError) {
        console.error("Migration error:", migError);
      }
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await req.json();

    // Intercept status transitioning to completed
    if (body.status === 'completed') {
      const existingOrder = await Order.findById(id);
      if (!existingOrder) {
        return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
      }

      // Transitioning from non-completed to completed
      if (existingOrder.status !== 'completed') {
        for (const item of existingOrder.items) {
          const menuItem = await MenuItem.findById(item.menuItemId);
          if (menuItem && menuItem.ingredients && menuItem.ingredients.length > 0) {
            for (const ingredient of menuItem.ingredients) {
              const rawItem = await RawItem.findById(ingredient.rawItemId);
              if (rawItem) {
                const deductQty = ingredient.quantity * item.quantity;
                
                // Deduct stock levels (capped at 0 to prevent negative inventory)
                rawItem.currentStock = Math.max(0, rawItem.currentStock - deductQty);
                await rawItem.save();

                // Create stock movement audit log
                await StockMovement.create({
                  rawItemId: ingredient.rawItemId,
                  quantity: -deductQty,
                  type: 'out',
                  reason: `Fulfillment of Order #${existingOrder.orderNumber || existingOrder._id.toString().slice(-4)}`,
                  referenceId: existingOrder._id.toString()
                });
              }
            }
          }
        }

        // Auto WhatsApp E-Bill Broadcast on Order Completion
        try {
          if (existingOrder.customerPhone) {
            const host = req.headers.get('host') || 'magnetclubandrestro.com';
            const protocol = host.includes('localhost') ? 'http' : 'https';
            const ebillUrl = `Magnetclubandrestro.com/Order/status/${existingOrder._id}/bill`;
            
            const messageText = `Thanks you for ordering with\n*Magnet Club & Restro*\nHere's your E-Bill: ${ebillUrl} \n\nGrab exclusive deals on Magnet Club & Restro Website\nMagnetclubandrestro.com`;
            
            // Background non-blocking execution
            sendWhatsAppMessage(existingOrder.customerPhone, messageText).catch(waErr => {
              console.error("Failed to send WhatsApp completed order message:", waErr);
            });
          }
        } catch (waErr) {
          console.error("WhatsApp completed order hook error:", waErr);
        }
      }
    }

    const order = await Order.findByIdAndUpdate(id, body, { new: true });
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

