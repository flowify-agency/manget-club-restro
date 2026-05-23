import dbConnect from '@/lib/mongodb';
import RawItem from '@/lib/models/RawItem';
import { NextResponse } from 'next/server';

export async function GET(req) {
  await dbConnect();
  try {
    const rawItems = await RawItem.find({}).sort({ name: 1 });
    return NextResponse.json({ success: true, data: rawItems });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { name, category, currentStock, unit, minimumStock, unitCost } = body;

    if (!name || !category || !unit) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const newItem = await RawItem.create({
      name,
      category,
      currentStock: Number(currentStock) || 0,
      unit,
      minimumStock: Number(minimumStock) || 0,
      unitCost: Number(unitCost) || 0,
    });

    return NextResponse.json({ success: true, data: newItem });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: 'An ingredient with this name already exists' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
