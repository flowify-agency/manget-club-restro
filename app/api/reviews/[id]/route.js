import dbConnect from '@/lib/mongodb';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  restaurantId: { type: String },
  tableId: { type: String },
  tableNumber: { type: Number },
  enjoyed: { type: Boolean, required: true },
  issueWith: { type: String },
  issueCategory: { type: String },
  feedback: { type: String },
}, { timestamps: true });

const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);

export async function PATCH(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await req.json();
    const review = await Review.findByIdAndUpdate(id, body, { new: true });
    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: review });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
