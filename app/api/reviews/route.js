import dbConnect from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  restaurantId: { type: String },
  tableId: { type: String },
  tableNumber: { type: Number },
  enjoyed: { type: Boolean, required: true },
  issueWith: { type: String }, // 'restaurant' | 'app'
  issueCategory: { type: String },
  feedback: { type: String },
}, { timestamps: true });

const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);

export async function GET(req) {
  await dbConnect();
  try {
    const reviews = await Review.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: reviews });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const review = await Review.create(body);
    return NextResponse.json({ success: true, data: review, id: review._id.toString() });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
