import dbConnect from '@/lib/mongodb';
import Order from '@/lib/models/Order';
import { NextResponse } from 'next/server';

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
    const order = await Order.findByIdAndUpdate(id, body, { new: true });
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
