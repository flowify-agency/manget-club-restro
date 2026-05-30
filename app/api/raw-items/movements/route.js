import dbConnect from '@/lib/mongodb';
import StockMovement from '@/lib/models/StockMovement';
import RawItem from '@/lib/models/RawItem';
import { NextResponse } from 'next/server';

export async function GET(req) {
  await dbConnect();
  try {
    // Ensure RawItem model is loaded to avoid Mongoose schema missing error during populate
    const movements = await StockMovement.find({})
      .populate({ path: 'rawItemId', model: RawItem })
      .sort({ createdAt: -1 })
      .limit(100);
    return NextResponse.json({ success: true, data: movements });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { rawItemId, quantity, type, reason, referenceId } = body;

    if (!rawItemId || quantity === undefined || !type || !reason) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const rawItem = await RawItem.findById(rawItemId);
    if (!rawItem) {
      return NextResponse.json({ success: false, error: 'Raw item not found' }, { status: 404 });
    }

    // Record stock movement log
    const qtyNum = Number(quantity);
    const movement = await StockMovement.create({
      rawItemId,
      quantity: qtyNum,
      type,
      reason,
      referenceId,
    });

    // Adjust the current stock level (prevent negative inventory from manual adjustments)
    if (rawItem.currentStock + qtyNum < 0) {
      return NextResponse.json({ success: false, error: 'Cannot deduct more than current stock level' }, { status: 400 });
    }
    rawItem.currentStock += qtyNum;
    await rawItem.save();

    return NextResponse.json({ 
      success: true, 
      data: { 
        movement, 
        currentStock: rawItem.currentStock 
      } 
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
