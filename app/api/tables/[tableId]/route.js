import dbConnect from '@/lib/mongodb';
import Table from '@/lib/models/Table';
import Zone from '@/lib/models/Zone';
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  await dbConnect();
  try {
    const { tableId } = await params;
    const table = await Table.findOne({ tableNumber: tableId });
    if (!table) {
      return NextResponse.json({ success: false, error: 'Table not found' }, { status: 404 });
    }

    // Populate zone info if zoneId exists
    let zone = null;
    if (table.zoneId) {
      zone = await Zone.findById(table.zoneId);
    }

    const tableData = table.toObject();
    tableData.zone = zone ? { _id: zone._id, name: zone.name } : null;

    return NextResponse.json({ success: true, data: tableData });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  await dbConnect();
  try {
    const { tableId } = await params;
    const body = await req.json();
    // Try updating by MongoDB _id first, then fallback to tableNumber
    let table = await Table.findByIdAndUpdate(tableId, body, { new: true });
    if (!table) {
      table = await Table.findOneAndUpdate({ tableNumber: tableId }, body, { new: true });
    }
    if (!table) {
      return NextResponse.json({ success: false, error: 'Table not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: table });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  await dbConnect();
  try {
    const { tableId } = await params;
    // Support deletion by MongoDB _id OR by tableNumber
    const deleted = await Table.findByIdAndDelete(tableId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Table not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
