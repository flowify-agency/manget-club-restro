import dbConnect from '@/lib/mongodb';
import Employee from '@/lib/models/Employee';
import Attendance from '@/lib/models/Attendance';
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const employee = await Employee.findById(id);
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: employee });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, phone, role, salary, passcode, status } = body;

    // Optional passcode validation
    if (passcode !== undefined && !/^\d{4}$/.test(passcode)) {
      return NextResponse.json({ success: false, error: 'Passcode must be exactly 4 digits' }, { status: 400 });
    }

    const updatedFields = {};
    if (name !== undefined) updatedFields.name = name;
    if (phone !== undefined) updatedFields.phone = phone;
    if (role !== undefined) updatedFields.role = role;
    if (salary !== undefined) updatedFields.salary = Number(salary);
    if (passcode !== undefined) updatedFields.passcode = passcode;
    if (status !== undefined) updatedFields.status = status;

    const updatedEmployee = await Employee.findByIdAndUpdate(
      id,
      updatedFields,
      { new: true, runValidators: true }
    );

    if (!updatedEmployee) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedEmployee });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: 'An employee with this passcode already exists' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  await dbConnect();
  try {
    const { id } = await params;
    const deletedEmployee = await Employee.findByIdAndDelete(id);
    if (!deletedEmployee) {
      return NextResponse.json({ success: false, error: 'Employee not found' }, { status: 404 });
    }
    // Cascade delete attendance logs
    await Attendance.deleteMany({ employeeId: id });

    return NextResponse.json({ success: true, message: 'Employee and attendance records deleted successfully' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
