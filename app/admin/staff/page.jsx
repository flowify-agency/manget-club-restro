'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  Printer, 
  X,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import './staff.css';

export default function StaffAdminPage() {
  const [activeTab, setActiveTab] = useState('terminal'); // 'terminal' | 'attendance' | 'employees' | 'payroll'
  
  // Data States
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [payrollStats, setPayrollStats] = useState([]);
  
  // Date & Filter States
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const offsetToday = new Date(today.getTime() + (5.5 * 60 * 60 * 1000)); // IST
    return offsetToday.toISOString().split('T')[0];
  });
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    const offsetToday = new Date(today.getTime() + (5.5 * 60 * 60 * 1000)); // IST
    return offsetToday.toISOString().substring(0, 7); // "YYYY-MM"
  });
  
  // Loading & Action States
  const [loading, setLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  
  // Terminal Keypad States
  const [selectedTerminalStaff, setSelectedTerminalStaff] = useState(null);
  const [pinValue, setPinValue] = useState('');
  const [terminalAlert, setTerminalAlert] = useState(null); // { type: 'success'|'error', title: string, text: string }

  // Modals States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  
  // Current Form States
  const [employeeForm, setEmployeeForm] = useState({
    id: '',
    name: '',
    phone: '',
    role: 'Waiter',
    salary: '',
    passcode: '',
    status: 'active'
  });
  
  const [overrideForm, setOverrideForm] = useState({
    employeeId: '',
    employeeName: '',
    date: '',
    checkIn: '',
    checkOut: '',
    status: 'Present',
    notes: ''
  });

  const rolesList = ['Manager', 'Chef', 'Waiter', 'Bartender', 'Security', 'Cleaner', 'Valet', 'Other'];

  // Load Employees
  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/employees');
        const data = await res.json();
        if (data.success) {
          setEmployees(data.data);
        }
      } catch (err) {
        console.error('Error fetching employees:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, [refreshTrigger]);

  // Load Daily Attendance when tab or selectedDate changes
  useEffect(() => {
    if (activeTab === 'attendance') {
      const fetchAttendance = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/admin/attendance?date=${selectedDate}`);
          const data = await res.json();
          if (data.success) {
            setAttendance(data.data);
          }
        } catch (err) {
          console.error('Error fetching attendance:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchAttendance();
    }
  }, [activeTab, selectedDate, refreshTrigger]);

  // Load Payroll when tab or selectedMonth changes
  useEffect(() => {
    if (activeTab === 'payroll') {
      const fetchPayroll = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/admin/attendance/stats?month=${selectedMonth}`);
          const data = await res.json();
          if (data.success) {
            setPayrollStats(data.data);
          }
        } catch (err) {
          console.error('Error fetching payroll:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchPayroll();
    }
  }, [activeTab, selectedMonth, refreshTrigger]);

  // Handle Terminal Keypad input
  const handleKeypadPress = (val) => {
    if (!selectedTerminalStaff) {
      setTerminalAlert({
        type: 'error',
        title: 'Selection Required',
        text: 'Please tap on your profile card first.'
      });
      return;
    }
    
    if (val === 'clear') {
      setPinValue('');
      return;
    }
    
    if (val === 'submit') {
      submitTerminalClock();
      return;
    }
    
    // Max 4 digit pin
    if (pinValue.length < 4) {
      setPinValue(prev => prev + val);
    }
  };

  const submitTerminalClock = async () => {
    if (!selectedTerminalStaff) return;
    if (pinValue.length !== 4) {
      setTerminalAlert({
        type: 'error',
        title: 'Incomplete PIN',
        text: 'Please enter your 4-digit security passcode.'
      });
      return;
    }

    try {
      const res = await fetch('/api/admin/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'terminal',
          passcode: pinValue
        })
      });
      const data = await res.json();

      if (data.success) {
        const timeStr = new Date(data.data.checkOut || data.data.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const typeStr = data.type === 'clock-in' ? 'CLOCK-IN' : 'CLOCK-OUT';
        const statusStr = data.data.status === 'Late' ? ' (LATE)' : '';
        
        setTerminalAlert({
          type: 'success',
          title: `${typeStr} SUCCESSFUL`,
          text: `${data.employee.name} clocked at ${timeStr}${statusStr}.`
        });
        
        // Success cleanup
        setPinValue('');
        setSelectedTerminalStaff(null);
        setRefreshTrigger(prev => prev + 1);

        // Auto clear alert
        setTimeout(() => setTerminalAlert(null), 5000);
      } else {
        setTerminalAlert({
          type: 'error',
          title: 'ACCESS DENIED',
          text: data.error || 'Incorrect security passcode.'
        });
        setPinValue('');
      }
    } catch (err) {
      setTerminalAlert({
        type: 'error',
        title: 'SYSTEM ERROR',
        text: 'Unable to communicate with verification servers.'
      });
    }
  };

  // Add Employee Form handler
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        resetEmployeeForm();
        setRefreshTrigger(prev => prev + 1);
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Error creating employee');
    }
  };

  // Edit Employee form loader
  const openEditModal = (emp) => {
    setEmployeeForm({
      id: emp._id,
      name: emp.name,
      phone: emp.phone,
      role: emp.role,
      salary: emp.salary,
      passcode: emp.passcode,
      status: emp.status
    });
    setShowEditModal(true);
  };

  // Save Edit Employee
  const handleEditEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/employees/${employeeForm.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowEditModal(false);
        resetEmployeeForm();
        setRefreshTrigger(prev => prev + 1);
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Error saving employee details');
    }
  };

  // Delete Employee
  const handleDeleteEmployee = async (id, name) => {
    if (confirm(`Are you sure you want to delete ${name}? This will also delete all their attendance records.`)) {
      try {
        const res = await fetch(`/api/admin/employees/${id}`, {
          method: 'DELETE'
        });
        const data = await res.json();
        if (data.success) {
          setRefreshTrigger(prev => prev + 1);
        }
      } catch (err) {
        alert('Error deleting employee');
      }
    }
  };

  // Format Date for datetime-local input fields
  const formatDateTimeForInput = (dateObj) => {
    if (!dateObj) return '';
    const d = new Date(dateObj);
    const tzOffset = d.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(d.getTime() - tzOffset)).toISOString().slice(0, 16);
    return localISOTime;
  };

  // Open Admin Override modal
  const openOverrideModal = (row) => {
    setOverrideForm({
      employeeId: row.employee._id,
      employeeName: row.employee.name,
      date: selectedDate,
      checkIn: row.attendance?.checkIn ? formatDateTimeForInput(row.attendance.checkIn) : '',
      checkOut: row.attendance?.checkOut ? formatDateTimeForInput(row.attendance.checkOut) : '',
      status: row.attendance?.status || 'Present',
      notes: row.attendance?.notes || ''
    });
    setShowOverrideModal(true);
  };

  // Save Override
  const handleSaveOverride = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'admin',
          employeeId: overrideForm.employeeId,
          date: overrideForm.date,
          checkIn: overrideForm.checkIn || null,
          checkOut: overrideForm.checkOut || null,
          status: overrideForm.status,
          notes: overrideForm.notes
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowOverrideModal(false);
        setRefreshTrigger(prev => prev + 1);
      } else {
        alert(data.error);
      }
    } catch (err) {
      alert('Error updating attendance record');
    }
  };

  const resetEmployeeForm = () => {
    setEmployeeForm({
      id: '',
      name: '',
      phone: '',
      role: 'Waiter',
      salary: '',
      passcode: '',
      status: 'active'
    });
  };

  // Format display dates/times
  const formatTime = (timeStr) => {
    if (!timeStr) return '--:--';
    return new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const calculateHours = (inTime, outTime) => {
    if (!inTime || !outTime) return '--';
    const diffMs = new Date(outTime) - new Date(inTime);
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours.toFixed(1) + ' hrs';
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Present': return 'badge badge-present';
      case 'Late': return 'badge badge-late';
      case 'Half Day': return 'badge badge-half';
      case 'Absent': return 'badge badge-absent';
      case 'Leave': return 'badge badge-leave';
      default: return 'badge';
    }
  };

  // Filter employees for listing
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(employeeSearch.toLowerCase()) || 
                          emp.phone.includes(employeeSearch);
    const matchesRole = roleFilter === 'All' || emp.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const activeEmployees = employees.filter(emp => emp.status === 'active');

  return (
    <div className="staff-dashboard">
      <div className="admin-page-title flex justify-between items-center mb-8">
        <h1 className="text-black londrina-shadow-regular text-4xl">Staff & Attendance Portal</h1>
        <button 
          onClick={() => setRefreshTrigger(prev => prev + 1)} 
          className="btn btn-secondary btn-sm"
          title="Refresh Data"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Sync</span>
        </button>
      </div>

      {/* Tabs Menu */}
      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'terminal' ? 'active' : ''}`}
          onClick={() => setActiveTab('terminal')}
        >
          PIN Terminal
        </button>
        <button 
          className={`admin-tab ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          Daily Attendance Sheet
        </button>
        <button 
          className={`admin-tab ${activeTab === 'employees' ? 'active' : ''}`}
          onClick={() => setActiveTab('employees')}
        >
          Employee Profiles
        </button>
        <button 
          className={`admin-tab ${activeTab === 'payroll' ? 'active' : ''}`}
          onClick={() => setActiveTab('payroll')}
        >
          Payroll & Reports
        </button>
      </div>

      {/* ─── TAB 1: TERMINAL ─── */}
      {activeTab === 'terminal' && (
        <div className="terminal-layout">
          {/* Active Employee Grid Selector */}
          <div className="staff-card">
            <div className="staff-card-header">
              <h2>Select Your Profile</h2>
              <span className="badge badge-present">{activeEmployees.length} Staff Online</span>
            </div>
            
            {activeEmployees.length === 0 ? (
              <p className="text-center p-4 text-zinc-500">No active employees found. Please register staff members first.</p>
            ) : (
              <div className="terminal-grid">
                {activeEmployees.map(emp => {
                  const initials = emp.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                  const isSelected = selectedTerminalStaff?._id === emp._id;
                  return (
                    <div 
                      key={emp._id} 
                      className={`terminal-staff-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedTerminalStaff(emp);
                        setPinValue('');
                        setTerminalAlert(null);
                      }}
                    >
                      <div className="terminal-avatar">{initials}</div>
                      <div className="terminal-name">{emp.name}</div>
                      <div className="terminal-role">{emp.role}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Virtual PIN Terminal */}
          <div className="staff-card flex flex-col items-center justify-center">
            <div className="staff-card-header w-full text-center">
              <h2>PIN</h2>
            </div>
            
            <div className="keypad-container w-full">
              <div className="text-sm font-bold text-center uppercase tracking-wider mb-1 text-zinc-500">
                {selectedTerminalStaff ? `Clocking: ${selectedTerminalStaff.name}` : 'Select Profile on Left'}
              </div>

              {/* Pin Display */}
              <div className={`keypad-display ${!selectedTerminalStaff || pinValue.length === 0 ? 'empty' : ''}`}>
                {selectedTerminalStaff 
                  ? (pinValue.length === 0 ? 'Enter PIN' : '*'.repeat(pinValue.length)) 
                  : 'READY'}
              </div>

              {/* Keypad Grid */}
              <div className="keypad-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button 
                    key={num} 
                    className="keypad-key"
                    onClick={() => handleKeypadPress(num.toString())}
                  >
                    {num}
                  </button>
                ))}
                <button 
                  className="keypad-key key-clear" 
                  onClick={() => handleKeypadPress('clear')}
                >
                  Clear
                </button>
                <button 
                  className="keypad-key" 
                  onClick={() => handleKeypadPress('0')}
                >
                  0
                </button>
                <button 
                  className="keypad-key key-submit" 
                  onClick={() => handleKeypadPress('submit')}
                >
                  Enter
                </button>
              </div>

              {/* Terminal Alerts */}
              {terminalAlert && (
                <div className={`terminal-alert ${terminalAlert.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                  <div className="flex items-center gap-2">
                    {terminalAlert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span className="alert-title">{terminalAlert.title}</span>
                  </div>
                  <div>{terminalAlert.text}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: DAILY ATTENDANCE LOG ─── */}
      {activeTab === 'attendance' && (
        <div className="staff-card">
          <div className="date-picker-row">
            <div className="form-group">
              <label>Select Date</label>
              <input 
                type="date" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)}
                className="custom-date-input"
              />
            </div>
          </div>

          <div className="table-container">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours Worked</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading && attendance.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center p-4">Loading attendance sheet...</td>
                  </tr>
                ) : attendance.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center p-4">No staff profiles registered.</td>
                  </tr>
                ) : (
                  attendance.map(row => {
                    const statusVal = row.attendance?.status || (selectedDate === new Date().toISOString().split('T')[0] ? 'Absent' : 'Absent');
                    return (
                      <tr key={row.employee._id}>
                        <td className="font-bold">{row.employee.name}</td>
                        <td>{row.employee.role}</td>
                        <td>
                          <span className={row.attendance ? getStatusBadgeClass(row.attendance.status) : 'badge badge-absent'}>
                            {row.attendance ? row.attendance.status : 'Absent'}
                          </span>
                        </td>
                        <td>{row.attendance?.checkIn ? formatTime(row.attendance.checkIn) : '--:--'}</td>
                        <td>{row.attendance?.checkOut ? formatTime(row.attendance.checkOut) : '--:--'}</td>
                        <td>{row.attendance ? calculateHours(row.attendance.checkIn, row.attendance.checkOut) : '--'}</td>
                        <td className="text-zinc-500 italic max-w-[200px] truncate">{row.attendance?.notes || '--'}</td>
                        <td>
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => openOverrideModal(row)}
                          >
                            <Edit size={12} />
                            <span>Override</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 3: EMPLOYEE PROFILES CRUD ─── */}
      {activeTab === 'employees' && (
        <div className="staff-content-grid">
          <div className="staff-card w-full">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-6">
              <div className="flex items-center gap-2 w-full sm:max-w-xs">
                <Search size={16} className="text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="Search by name or phone..." 
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                  className="form-input flex-1"
                />
              </div>

              <div className="flex gap-3 w-full sm:w-auto">
                <select 
                  value={roleFilter} 
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="form-select flex-1 sm:flex-initial"
                >
                  <option value="All">All Roles</option>
                  {rolesList.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                
                <button 
                  onClick={() => {
                    resetEmployeeForm();
                    setShowAddModal(true);
                  }}
                  className="btn btn-primary"
                >
                  <Plus size={16} />
                  <span>Register Employee</span>
                </button>
              </div>
            </div>

            <div className="table-container">
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Phone</th>
                    <th>Salary (Monthly)</th>
                    <th>Security PIN</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center p-4">No employees matching criteria.</td>
                    </tr>
                  ) : (
                    filteredEmployees.map(emp => (
                      <tr key={emp._id}>
                        <td className="font-bold">{emp.name}</td>
                        <td>{emp.role}</td>
                        <td>{emp.phone}</td>
                        <td className="font-semibold">₹{emp.salary.toLocaleString('en-IN')}</td>
                        <td className="font-mono tracking-widest text-zinc-600">{emp.passcode}</td>
                        <td>
                          <span className={`badge ${emp.status === 'active' ? 'badge-present' : 'badge-inactive'}`}>
                            {emp.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => openEditModal(emp)}
                              className="btn btn-secondary btn-sm"
                              title="Edit Employee"
                            >
                              <Edit size={12} />
                            </button>
                            <button 
                              onClick={() => handleDeleteEmployee(emp._id, emp.name)}
                              className="btn btn-danger btn-sm"
                              title="Remove Employee"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 4: PAYROLL & REPORTS ─── */}
      {activeTab === 'payroll' && (
        <div className="staff-card">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
            <div className="form-group">
              <label>Select Payroll Month</label>
              <input 
                type="month" 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="custom-date-input"
              />
            </div>
            
            <button 
              onClick={() => window.print()} 
              className="btn btn-secondary"
            >
              <Printer size={16} />
              <span>Print Payroll Report</span>
            </button>
          </div>

          <div className="table-container">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Role</th>
                  <th>Base Salary</th>
                  <th>Present</th>
                  <th>Late</th>
                  <th>Half Day</th>
                  <th>Leave</th>
                  <th>Absent</th>
                  <th>Payable Days</th>
                  <th>Estimated Payout</th>
                </tr>
              </thead>
              <tbody>
                {loading && payrollStats.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center p-4">Computing monthly statistics...</td>
                  </tr>
                ) : payrollStats.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center p-4">No employee payroll data found for this month.</td>
                  </tr>
                ) : (
                  payrollStats.map(row => (
                    <tr key={row.employee._id}>
                      <td className="font-bold">{row.employee.name}</td>
                      <td>{row.employee.role}</td>
                      <td>₹{row.employee.salary.toLocaleString('en-IN')}</td>
                      <td className="text-emerald-600 font-bold">{row.summary.present}</td>
                      <td className="text-amber-600 font-bold">{row.summary.late}</td>
                      <td className="text-yellow-600 font-bold">{row.summary.halfDay}</td>
                      <td className="text-blue-600 font-bold">{row.summary.leave}</td>
                      <td className="text-rose-600 font-bold">{row.summary.absent}</td>
                      <td className="font-semibold text-zinc-900">{row.summary.payableDays} / {row.summary.activeDaysInMonth}</td>
                      <td className="font-bold text-lg text-emerald-700">₹{row.summary.estimatedPayout.toLocaleString('en-IN')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── MODAL: REGISTER EMPLOYEE ─── */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Register New Employee</h3>
              <button onClick={() => setShowAddModal(false)} className="modal-close"><X size={18} /></button>
            </div>
            <form onSubmit={handleAddEmployee} className="staff-form">
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  value={employeeForm.name} 
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Chef Rohan Kumar"
                  className="form-input"
                  required
                />
              </div>
              <div className="staff-form-cols-2">
                <div className="form-group">
                  <label>Role</label>
                  <select 
                    value={employeeForm.role}
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, role: e.target.value }))}
                    className="form-select"
                  >
                    {rolesList.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Mobile Number</label>
                  <input 
                    type="text" 
                    value={employeeForm.phone} 
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="10-digit number"
                    maxLength="10"
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div className="staff-form-cols-2">
                <div className="form-group">
                  <label>Monthly Salary (INR)</label>
                  <input 
                    type="number" 
                    value={employeeForm.salary} 
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, salary: e.target.value }))}
                    placeholder="e.g. 25000"
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Security PIN (4 digits)</label>
                  <input 
                    type="text" 
                    value={employeeForm.passcode} 
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, passcode: e.target.value }))}
                    placeholder="e.g. 8852"
                    maxLength="4"
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Register</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: EDIT EMPLOYEE PROFILE ─── */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Edit Employee Details</h3>
              <button onClick={() => setShowEditModal(false)} className="modal-close"><X size={18} /></button>
            </div>
            <form onSubmit={handleEditEmployee} className="staff-form">
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  value={employeeForm.name} 
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, name: e.target.value }))}
                  className="form-input"
                  required
                />
              </div>
              <div className="staff-form-cols-2">
                <div className="form-group">
                  <label>Role</label>
                  <select 
                    value={employeeForm.role}
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, role: e.target.value }))}
                    className="form-select"
                  >
                    {rolesList.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Mobile Number</label>
                  <input 
                    type="text" 
                    value={employeeForm.phone} 
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, phone: e.target.value }))}
                    maxLength="10"
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div className="staff-form-cols-2">
                <div className="form-group">
                  <label>Monthly Salary (INR)</label>
                  <input 
                    type="number" 
                    value={employeeForm.salary} 
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, salary: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Security PIN (4 digits)</label>
                  <input 
                    type="text" 
                    value={employeeForm.passcode} 
                    onChange={(e) => setEmployeeForm(prev => ({ ...prev, passcode: e.target.value }))}
                    maxLength="4"
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select 
                  value={employeeForm.status}
                  onChange={(e) => setEmployeeForm(prev => ({ ...prev, status: e.target.value }))}
                  className="form-select"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEditModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: OVERRIDE ATTENDANCE ─── */}
      {showOverrideModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Override Attendance: {overrideForm.employeeName}</h3>
              <button onClick={() => setShowOverrideModal(false)} className="modal-close"><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveOverride} className="staff-form">
              <div className="form-group">
                <label>Date</label>
                <input 
                  type="date" 
                  value={overrideForm.date} 
                  disabled
                  className="form-input bg-zinc-100 cursor-not-allowed"
                />
              </div>
              <div className="staff-form-cols-2">
                <div className="form-group">
                  <label>Check In Time</label>
                  <input 
                    type="datetime-local" 
                    value={overrideForm.checkIn} 
                    onChange={(e) => setOverrideForm(prev => ({ ...prev, checkIn: e.target.value }))}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Check Out Time</label>
                  <input 
                    type="datetime-local" 
                    value={overrideForm.checkOut} 
                    onChange={(e) => setOverrideForm(prev => ({ ...prev, checkOut: e.target.value }))}
                    className="form-input"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Attendance Status</label>
                <select 
                  value={overrideForm.status}
                  onChange={(e) => setOverrideForm(prev => ({ ...prev, status: e.target.value }))}
                  className="form-select"
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label>Notes / Override Reason</label>
                <input 
                  type="text" 
                  value={overrideForm.notes} 
                  onChange={(e) => setOverrideForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="e.g. Stuck in traffic / Medical leave"
                  className="form-input"
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowOverrideModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Apply Override</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
