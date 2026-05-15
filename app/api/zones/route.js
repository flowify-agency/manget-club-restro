import dbConnect from '@/lib/mongodb';
import Zone from '@/lib/models/Zone';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  try {
    const zones = await Zone.find().sort({ name: 1 });
    return NextResponse.json({ success: true, data: zones });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const zone = await Zone.create(body);
    return NextResponse.json({ success: true, data: zone });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
