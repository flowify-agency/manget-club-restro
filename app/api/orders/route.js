import dbConnect from '@/lib/mongodb';
import Order from '@/lib/models/Order';
import MenuItem from '@/lib/models/MenuItem';
import Customer from '@/lib/models/Customer';
import { NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '../../../lib/whatsapp';

export async function GET(req) {
  await dbConnect();
  try {
    // Self-healing database migration for MG test orders
    try {
      const mgOrders = await Order.find({ orderNumber: /^MG/ });
      for (const ord of mgOrders) {
        const count = await Order.countDocuments({ tableId: ord.tableId, _id: { $lt: ord._id } });
        const sequence = String(count + 1).padStart(3, '0');
        ord.orderNumber = `T${ord.tableId}-${sequence}`;
        await ord.save();
      }
    } catch (migError) {
      console.error("Migration error:", migError);
    }

    const { searchParams } = new URL(req.url);
    const phone = searchParams.get('phone');
    const tableId = searchParams.get('tableId');

    let query = {};
    if (phone) query.customerPhone = phone;
    if (tableId) query.tableId = tableId;

    const orders = await Order.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const order = new Order(body);
    await order.save();

    // Subtract credit balance if deposit is used
    if (order.depositUsed > 0 && order.customerPhone) {
      const cleanPhone = order.customerPhone.replace('+91', '').trim();
      await Customer.findOneAndUpdate(
        { phone: cleanPhone },
        { $inc: { creditBalance: -order.depositUsed } }
      );
    }

    // Deep Analytics Purchase Tracking Hook
    try {
      const itemIds = order.items.map(item => item.menuItemId);
      for (const item of order.items) {
        const otherItemIds = itemIds.filter(id => id !== item.menuItemId);
        
        // Find the item and update counters
        const dbItem = await MenuItem.findById(item.menuItemId);
        if (dbItem) {
          if (!dbItem.analytics) {
            dbItem.analytics = { viewsCount: 0, cartAddsCount: 0, ordersCount: 0, revenueGenerated: 0, coOccurrences: [] };
          }
          dbItem.analytics.ordersCount = (dbItem.analytics.ordersCount || 0) + item.quantity;
          dbItem.analytics.revenueGenerated = (dbItem.analytics.revenueGenerated || 0) + (item.price * item.quantity);
          
          // Update co-occurrences (Matrix showing what items are bought together)
          for (const otherId of otherItemIds) {
            if (!dbItem.analytics.coOccurrences) {
              dbItem.analytics.coOccurrences = [];
            }
            const existingCo = dbItem.analytics.coOccurrences.find(co => String(co.menuItemId) === String(otherId));
            if (existingCo) {
              existingCo.count += 1;
            } else {
              dbItem.analytics.coOccurrences.push({ menuItemId: otherId, count: 1 });
            }
          }
          await dbItem.save();
        }
      }
    } catch (anErr) {
      console.error("Order analytics purchase tracking hook error:", anErr);
    }

    // Auto WhatsApp E-Bill Broadcast Hook
    try {
      if (order.customerPhone) {
        const itemsString = order.items.map(item => `${item.name} x ${item.quantity}`).join(', ');
        const statusUrl = `Magnetclubandrestro.com/Order/in/order-status/${order._id}`;
        const messageText = `We received your order of ${itemsString}\n*We have started making Your Order!!*\n\nYou can check the order status here\n${statusUrl}`;
        
        // Background non-blocking execution
        sendWhatsAppMessage(order.customerPhone, messageText).catch(waErr => {
          console.error("Failed to send WhatsApp message inside order hook:", waErr);
        });
      }
    } catch (waErr) {
      console.error("WhatsApp Order Confirmation hook crash prevented:", waErr);
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
