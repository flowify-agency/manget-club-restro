import dbConnect from '@/lib/mongodb';
import Order from '@/lib/models/Order';
import Reservation from '@/lib/models/Reservation';
import RawItem from '@/lib/models/RawItem';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  await dbConnect();
  try {
    const [ordersCount, reservationsCount, rawItemsCount] = await Promise.all([
      Order.countDocuments({ status: { $in: ['pending', 'preparing', 'ready'] } }),
      Reservation.countDocuments({ status: 'pending' }),
      RawItem.countDocuments({ $expr: { $lte: ['$currentStock', '$minimumStock'] } })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        orders: ordersCount,
        reservations: reservationsCount,
        rawItems: rawItemsCount
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
