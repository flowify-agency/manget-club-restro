import dbConnect from '@/lib/mongodb';
import Category from '@/lib/models/Category';
import { NextResponse } from 'next/server';

export async function GET() {
  await dbConnect();
  try {
    const categories = await Category.find().sort({ name: 1 });
    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const { name } = await req.json();
    const category = await Category.create({ name: name.trim() });
    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    // Handle duplicate key error
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: 'Category already exists' }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
