import dbConnect from '@/lib/mongodb';
import Employee from '@/lib/models/Employee';
import { NextResponse } from 'next/server';

export async function GET(req) {
  await dbConnect();
  try {
    const employees = await Employee.find({}).sort({ status: 1, name: 1 });
    return NextResponse.json({ success: true, data: employees });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { name, phone, role, salary, passcode } = body;

    if (!name || !phone || !role || salary === undefined || !passcode) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Passcode should be exactly 4 digits
    if (!/^\d{4}$/.test(passcode)) {
      return NextResponse.json({ success: false, error: 'Passcode must be exactly 4 digits' }, { status: 400 });
    }

    const newEmployee = await Employee.create({
      name,
      phone,
      role,
      salary: Number(salary) || 0,
      passcode,
      status: 'active'
    });

    return NextResponse.json({ success: true, data: newEmployee });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: 'An employee with this passcode already exists' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
