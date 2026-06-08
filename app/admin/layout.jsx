'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ListChevronsUpDown,
  CupSoda, 
  Utensils, 
  BookMarked,
  Calendar, 
  CalendarSearch,
  Users,
  Logs,
  LogOut,
  Scan,
  Package,
  MoreHorizontal,
  X,
  MessageSquare,
  Ticket
} from 'lucide-react';
import './Admin.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [badgeCounts, setBadgeCounts] = useState({ orders: 0, reservations: 0, rawItems: 0 });

  // Primary bottom-bar items (shown directly on bottom nav)
  const primaryNav = [
    { label: 'Scanner', href: '/admin/scanner', icon: Scan },
    { label: 'Orders', href: '/admin/orders', icon: CupSoda },
    { label: 'Raw Items', href: '/admin/raw-items', icon: ListChevronsUpDown },
    { label: 'Menu', href: '/admin/menu', icon: Logs },
  ];

  // Overflow items (shown in "More" drawer)
  const overflowNav = [
    { label: 'Events', href: '/admin/events', icon: CalendarSearch },
    { label: 'Tickets', href: '/admin/tickets', icon: Ticket },
    { label: 'Reservations', href: '/admin/reservations', icon: BookMarked },
    { label: 'Product Insights', href: '/admin/analytics', icon: LayoutDashboard },
    { label: 'Staff Mgmt', href: '/admin/staff', icon: Users },
    { label: 'WhatsApp', href: '/admin/whatsapp', icon: MessageSquare },
  ];

  // Full navGroups for grouped desktop sidebar dividers per guidelines
  const navGroups = [
    {
      title: 'Operations',
      items: [
        { label: 'Scanner', href: '/admin/scanner', icon: Scan },
        { label: 'Orders', href: '/admin/orders', icon: CupSoda },
      ]
    },
    {
      title: 'Management',
      items: [
        { label: 'Menu Mgmt', href: '/admin/menu', icon: Logs },
        { label: 'Raw Items', href: '/admin/raw-items', icon: ListChevronsUpDown },
        { label: 'Staff Mgmt', href: '/admin/staff', icon: Users },
        { label: 'Product Insights', href: '/admin/analytics', icon: LayoutDashboard },
      ]
    },
    {
      title: 'Logistics',
      items: [
        { label: 'Events', href: '/admin/events', icon: CalendarSearch },
        { label: 'Tickets', href: '/admin/tickets', icon: Ticket },
        { label: 'Reservations', href: '/admin/reservations', icon: BookMarked },
      ]
    },
    {
      title: 'System',
      items: [
        { label: 'WhatsApp', href: '/admin/whatsapp', icon: MessageSquare },
      ]
    }
  ];

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const authStatus = sessionStorage.getItem('admin_authenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
    setCheckingAuth(false);
  }, []);

  // Close more drawer on route change
  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const fetchBadgeCounts = async () => {
    try {
      const res = await fetch('/api/admin/notifications');
      const data = await res.json();
      if (data.success && data.data) {
        setBadgeCounts(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch admin badge counts:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBadgeCounts();
      const interval = setInterval(fetchBadgeCounts, 20000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, pathname]);

  const getBadgeCount = (label) => {
    const cleanLabel = label.toLowerCase();
    if (cleanLabel.includes('order')) return badgeCounts.orders;
    if (cleanLabel.includes('reservation')) return badgeCounts.reservations;
    if (cleanLabel.includes('raw item')) return badgeCounts.rawItems;
    return 0;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (
      (username === 'Thilak' && password === '8008439762') ||
      ((username.toLowerCase() === 'manget' || username.toLowerCase() === 'magnet') && password === '9241221332')
    ) {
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
      <div className="loader-container auth-loading-container">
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

  // Check if current path is in overflow items (to highlight "More" button)
  const isOverflowActive = overflowNav.some(item => pathname === item.href);

  return (
    <div className="admin-layout">
      {/* ─── Desktop Sidebar (hidden on mobile via CSS) ─── */}
      <nav className="admin-sidebar admin-sidebar-desktop">
        <div className="admin-brand">
          <span className="londrina-shadow-regular tracking-widest block admin-brand-logo">
            <span className="logo-short text-black">M</span>
            <span className="logo-full text-black">MAGNET</span>
          </span>
        </div>
        
        <div className="admin-nav-links">
          {navGroups.map(group => (
            <div key={group.title} className="nav-group-section">
              <div className="nav-group-title">{group.title}</div>
              <div className="nav-group-items">
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link 
                      key={item.href} 
                      href={item.href}
                      className={`admin-nav-link ${isActive ? 'active' : ''}`}
                    >
                      <Icon size={20} className="nav-icon" />
                      <span className="nav-label-text flex-1">{item.label}</span>
                      {getBadgeCount(item.label) > 0 && (
                        <span className="admin-nav-badge">
                          {getBadgeCount(item.label)}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <button 
            onClick={handleLogout}
            className="admin-nav-link logout-btn"
          >
            <LogOut size={20} className="nav-icon" />
            <span className="nav-label-text">Log Out</span>
          </button>
        </div>

        <div className="sidebar-status-footer">
          <span className="status-blink-dot"></span>
          <span className="status-text">SYS ACTIVE [HQ]</span>
        </div>
      </nav>

      {/* ─── Mobile Bottom Navigation Bar (hidden on desktop via CSS) ─── */}
      {isMobile && (
        <>
          {/* More Drawer Overlay */}
          {moreOpen && (
            <div className="mobile-more-overlay" onClick={() => setMoreOpen(false)}>
              <div className="mobile-more-drawer" onClick={(e) => e.stopPropagation()}>
                <div className="mobile-more-header">
                  <span className="mobile-more-title">MORE</span>
                  <button className="mobile-more-close" onClick={() => setMoreOpen(false)}>
                    <X size={18} />
                  </button>
                </div>
                <div className="mobile-more-grid">
                  {overflowNav.map(item => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`mobile-more-item ${isActive ? 'active' : ''}`}
                      >
                        <div className="mobile-more-icon-wrap">
                          <Icon size={18} />
                          {getBadgeCount(item.label) > 0 && (
                            <span className="mobile-drawer-badge">
                              {getBadgeCount(item.label)}
                            </span>
                          )}
                        </div>
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Fixed Bottom Bar */}
          <nav className="mobile-bottom-nav">
            {primaryNav.map(item => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`mobile-bottom-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                  {getBadgeCount(item.label) > 0 && (
                    <span className="mobile-nav-badge">
                      {getBadgeCount(item.label)}
                    </span>
                  )}
                  <span className="mobile-bottom-label">{item.label}</span>
                </Link>
              );
            })}
            <button
              className={`mobile-bottom-item ${isOverflowActive || moreOpen ? 'active' : ''}`}
              onClick={() => setMoreOpen(!moreOpen)}
            >
              <MoreHorizontal size={20} strokeWidth={moreOpen ? 2.5 : 1.8} />
              {badgeCounts.reservations > 0 && (
                <span className="mobile-nav-badge">
                  {badgeCounts.reservations}
                </span>
              )}
              <span className="mobile-bottom-label">More</span>
            </button>
          </nav>
        </>
      )}

      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}
