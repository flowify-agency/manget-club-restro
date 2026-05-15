import dbConnect from '@/lib/mongodb';
import Table from '@/lib/models/Table';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    return NextResponse.json({ success: true, data: tables });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const table = await Table.create(body);
    return NextResponse.json({ success: true, data: table });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
