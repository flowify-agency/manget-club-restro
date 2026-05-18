import dbConnect from '@/lib/mongodb';
import Order from '@/lib/models/Order';
import { NextResponse } from 'next/server';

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
    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
