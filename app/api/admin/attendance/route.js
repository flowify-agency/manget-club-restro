import dbConnect from '@/lib/mongodb';
import Employee from '@/lib/models/Employee';
import Attendance from '@/lib/models/Attendance';
import { NextResponse } from 'next/server';

// Helper to get current date string in IST (UTC+5:30)
function getISTDateString() {
  const utc = new Date();
  const ist = new Date(utc.getTime() + (5.5 * 60 * 60 * 1000));
  return ist.toISOString().split('T')[0];
}

// Helper to check if a time is late (after 10:00 AM IST)
function checkIsLate() {
  const utc = new Date();
  const ist = new Date(utc.getTime() + (5.5 * 60 * 60 * 1000));
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  return (hours > 10) || (hours === 10 && minutes > 0);
}

export async function GET(req) {
  await dbConnect();
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || getISTDateString();

    // Fetch all active employees
    const employees = await Employee.find({ status: 'active' }).sort({ name: 1 });
    
    // Fetch all attendance records for this date
    const attendanceRecords = await Attendance.find({ date });

    // Map employees to their attendance records (if any)
    const data = employees.map(emp => {
      const record = attendanceRecords.find(r => r.employeeId.toString() === emp._id.toString());
      return {
        employee: emp,
        attendance: record || null
      };
    });

    // Also include inactive employees if they have attendance records for this date
    const inactiveEmployees = await Employee.find({ status: 'inactive' });
    inactiveEmployees.forEach(emp => {
      const record = attendanceRecords.find(r => r.employeeId.toString() === emp._id.toString());
      if (record) {
        data.push({
          employee: emp,
          attendance: record
        });
      }
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  await dbConnect();
  try {
    const body = await req.json();
    const { mode, passcode, employeeId, date, checkIn, checkOut, status, notes } = body;

    // ─── MODE 1: TERMINAL PIN CLOCK-IN/OUT ───
    if (mode === 'terminal') {
      if (!passcode) {
        return NextResponse.json({ success: false, error: 'Passcode is required' }, { status: 400 });
      }

      // Find active employee by passcode
      const employee = await Employee.findOne({ passcode, status: 'active' });
      if (!employee) {
        return NextResponse.json({ success: false, error: 'Invalid security passcode' }, { status: 400 });
      }

      const todayStr = getISTDateString();
      let record = await Attendance.findOne({ employeeId: employee._id, date: todayStr });

      const now = new Date();

      if (!record) {
        // Clock-In
        const isLate = checkIsLate();
        record = await Attendance.create({
          employeeId: employee._id,
          date: todayStr,
          checkIn: now,
          status: isLate ? 'Late' : 'Present'
        });
        return NextResponse.json({ 
          success: true, 
          type: 'clock-in', 
          employee: { name: employee.name, role: employee.role },
          data: record 
        });
      } else if (!record.checkOut) {
        // Clock-Out
        record.checkOut = now;
        await record.save();
        return NextResponse.json({ 
          success: true, 
          type: 'clock-out', 
          employee: { name: employee.name, role: employee.role },
          data: record 
        });
      } else {
        // Already clocked out
        return NextResponse.json({ 
          success: false, 
          error: `${employee.name} has already clocked out for today.` 
        }, { status: 400 });
      }
    }

    // ─── MODE 2: ADMIN OVERRIDE ───
    if (mode === 'admin') {
      if (!employeeId || !date) {
        return NextResponse.json({ success: false, error: 'Employee ID and Date are required' }, { status: 400 });
      }

      let record = await Attendance.findOne({ employeeId, date });

      if (record) {
        // Update existing record
        record.checkIn = checkIn ? new Date(checkIn) : record.checkIn;
        record.checkOut = checkOut ? new Date(checkOut) : record.checkOut;
        record.status = status || record.status;
        record.notes = notes !== undefined ? notes : record.notes;
        await record.save();
      } else {
        // Create new record
        record = await Attendance.create({
          employeeId,
          date,
          checkIn: checkIn ? new Date(checkIn) : undefined,
          checkOut: checkOut ? new Date(checkOut) : undefined,
          status: status || 'Present',
          notes: notes || ''
        });
      }

      return NextResponse.json({ success: true, data: record });
    }

    return NextResponse.json({ success: false, error: 'Invalid mode' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
