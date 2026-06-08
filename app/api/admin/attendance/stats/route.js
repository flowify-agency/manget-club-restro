import dbConnect from '@/lib/mongodb';
import Employee from '@/lib/models/Employee';
import Attendance from '@/lib/models/Attendance';
import { NextResponse } from 'next/server';

// Helper to get current month in IST (UTC+5:30) as YYYY-MM
function getISTMonthString() {
  const utc = new Date();
  const ist = new Date(utc.getTime() + (5.5 * 60 * 60 * 1000));
  return ist.toISOString().substring(0, 7); // "YYYY-MM"
}

export async function GET(req) {
  await dbConnect();
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month') || getISTMonthString(); // Format: YYYY-MM

    // Get number of days in the month
    const [year, monthNum] = month.split('-').map(Number);
    const totalDaysInMonth = new Date(year, monthNum, 0).getDate();

    // Fetch all employees
    const employees = await Employee.find({}).sort({ status: 1, name: 1 });

    // Fetch all attendance records for this month (regex match YYYY-MM-*)
    const startPrefix = `${month}-`;
    const attendanceRecords = await Attendance.find({
      date: { $regex: `^${startPrefix}` }
    });

    const stats = employees.map(emp => {
      const empRecords = attendanceRecords.filter(r => r.employeeId.toString() === emp._id.toString());
      
      let present = 0;
      let late = 0;
      let halfDay = 0;
      let leave = 0;
      let absent = 0;

      empRecords.forEach(r => {
        if (r.status === 'Present') present++;
        else if (r.status === 'Late') late++;
        else if (r.status === 'Half Day') halfDay++;
        else if (r.status === 'Leave') leave++;
        else if (r.status === 'Absent') absent++;
      });

      // Payable days calculation
      const payableDays = present + late + (halfDay * 0.5) + leave;
      
      // Prorate base days if employee joined mid-month
      let activeDaysInMonth = totalDaysInMonth;
      const joined = new Date(emp.joinedDate);
      const startOfMonth = new Date(year, monthNum - 1, 1);
      const endOfMonth = new Date(year, monthNum, 0);
      
      if (joined > startOfMonth && joined <= endOfMonth) {
        const diffTime = Math.abs(endOfMonth - joined);
        activeDaysInMonth = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      }

      // Pro-rated payout estimation
      const estimatedPayout = Math.round((payableDays / activeDaysInMonth) * emp.salary);

      return {
        employee: emp,
        summary: {
          present,
          late,
          halfDay,
          leave,
          absent,
          payableDays,
          totalDaysInMonth,
          activeDaysInMonth,
          estimatedPayout: emp.status === 'active' || payableDays > 0 ? Math.min(estimatedPayout, emp.salary) : 0
        }
      };
    });

    return NextResponse.json({ success: true, data: stats });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
