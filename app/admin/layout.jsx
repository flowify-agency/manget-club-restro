'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Utensils, 
  Calendar, 
  Users,
  LogOut
} from 'lucide-react';
import './Admin.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const navItems = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Menu Mgmt', href: '/admin/menu', icon: Utensils },
    { label: 'Events', href: '/admin/events', icon: Calendar },
    { label: 'Staff', href: '/admin/staff', icon: Users },
  ];

  useEffect(() => {
    const authStatus = sessionStorage.getItem('admin_authenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
    setCheckingAuth(false);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username === 'Thilak' && password === '8008439762') {
      sessionStorage.setItem('admin_authenticated', 'true');
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('ACCESS DENIED: INVALID SIGNATURE');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_authenticated');
    setIsAuthenticated(false);
    setUsername('');
    setPassword('');
  };

  if (checkingAuth) {
    return (
      <div className="loader-container" style={{ background: '#020202' }}>
        <div className="loader"></div>
      </div>
    );
  }

  // Intercept layout rendering if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="admin-login-overlay">
        <form onSubmit={handleLogin} className="admin-login-box">
          <span className="hud-corner-bl"></span>
          <span className="hud-corner-br"></span>
          
          <div className="admin-login-header">
            <h1 className="admin-login-title londrina-shadow-regular">MAGNET</h1>
            <p className="admin-login-subtitle">HQ SECURE GATEWAY</p>
          </div>

          {error && <div className="admin-login-error">{error}</div>}

          <div className="admin-login-input-group">
            <label className="admin-login-label">ACCESS KEY ID</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="admin-login-input" 
              placeholder="ENTER ADMIN ID"
              required 
            />
          </div>

          <div className="admin-login-input-group">
            <label className="admin-login-label">SECURITY PASSCODE</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-login-input" 
              placeholder="ENTER SECURE KEY"
              required 
            />
          </div>

          <button type="submit" className="admin-login-submit">
            ESTABLISH CONNECTION
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <nav className="admin-sidebar">
        <div className="admin-brand">
          <span className="londrina-shadow-regular tracking-widest block admin-brand-logo">
            MAGNET
          </span>
        </div>
        
        <div className="admin-nav-links">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`admin-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={14} className="nav-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Integrated Log Out Button directly in Nav links */}
          <button 
            onClick={handleLogout}
            className="admin-nav-link"
            style={{ 
              marginTop: '2rem', 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              textAlign: 'left',
              width: '100%'
            }}
          >
            <LogOut size={14} className="nav-icon" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Operational Status Footer */}
        <div className="sidebar-status-footer">
          <span className="status-blink-dot"></span>
          <span className="status-text">SYS ACTIVE [HQ]</span>
        </div>
      </nav>
      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}
