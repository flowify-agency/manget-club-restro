import dbConnect from '@/lib/mongodb';
import MenuItem from '@/lib/models/MenuItem';
import { NextResponse } from 'next/server';

export async function GET(req) {
  await dbConnect();
  try {
    const { searchParams } = new URL(req.url);
    const zoneId = searchParams.get('zoneId');
    const all = searchParams.get('all') === 'true' || searchParams.get('admin') === 'true';

    let query = {};
    if (!all) {
      query.isAvailable = { $ne: false };
    }

    if (zoneId) {
      // Return items available in this zone OR items with no zone restrictions
      query.$or = [
        { zones: zoneId },
        { zones: { $size: 0 } },
        { zones: { $exists: false } },
      ];
    }

    const items = await MenuItem.find(query).sort({ category: 1, name: 1 });
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const item = await MenuItem.create(body);
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
