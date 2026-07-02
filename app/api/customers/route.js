import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Customer from '@/lib/models/Customer';

export async function GET(request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (!phone) {
      return NextResponse.json({ success: false, error: 'Phone parameter is required' }, { status: 400 });
    }

    // Clean phone number (normalize to 10 digits)
    const cleanPhone = phone.replace('+91', '').trim();
    const customer = await Customer.findOne({ phone: cleanPhone });
    
    // If not found, return 0 balance
    const balance = customer ? customer.creditBalance : 0;

    return NextResponse.json({ success: true, balance });
  } catch (error) {
    console.error('Fetch customer balance error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
