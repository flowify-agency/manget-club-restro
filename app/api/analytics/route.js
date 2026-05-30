import dbConnect from '@/lib/mongodb';
import MenuItem from '@/lib/models/MenuItem';
import TrafficLog from '@/lib/models/TrafficLog';
import { NextResponse } from 'next/server';

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { type } = body;

    if (type === 'page-visit') {
      const { page, source, tableId } = body;
      if (!page || !source) {
        return NextResponse.json({ success: false, error: 'Invalid page visit parameters' }, { status: 400 });
      }
      await TrafficLog.create({
        page,
        source,
        tableId: tableId || null
      });
      return NextResponse.json({ success: true });
    }

    const { menuItemId } = body;
    if (!menuItemId || !['view', 'cart-add'].includes(type)) {
      return NextResponse.json({ success: false, error: 'Invalid parameters' }, { status: 400 });
    }

    const dbItem = await MenuItem.findById(menuItemId);
    if (!dbItem) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    if (!dbItem.analytics) {
      dbItem.analytics = {
        viewsCount: 0,
        cartAddsCount: 0,
        ordersCount: 0,
        revenueGenerated: 0,
        coOccurrences: []
      };
    }

    if (type === 'view') {
      dbItem.analytics.viewsCount = (dbItem.analytics.viewsCount || 0) + 1;
    } else if (type === 'cart-add') {
      dbItem.analytics.cartAddsCount = (dbItem.analytics.cartAddsCount || 0) + 1;
    }

    await dbItem.save();
    return NextResponse.json({ success: true, analytics: dbItem.analytics });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
