import dbConnect from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

const StaffCallSchema = new mongoose.Schema({
  tableId: { type: String, required: true },
  tableNumber: { type: Number },
  zoneName: { type: String },
  reason: { type: String, default: 'Customer needs assistance' },
  resolved: { type: Boolean, default: false },
}, { timestamps: true });

const StaffCall = mongoose.models.StaffCall || mongoose.model('StaffCall', StaffCallSchema);

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const call = await StaffCall.create(body);
    return NextResponse.json({ success: true, data: call });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  await dbConnect();
  try {
    const calls = await StaffCall.find({ resolved: false }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: calls });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
