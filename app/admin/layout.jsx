'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './Admin.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Orders', href: '/admin/orders' },
    { label: 'Menu Mgmt', href: '/admin/menu' },
    { label: 'Events', href: '/admin/events' },
    { label: 'Staff', href: '/admin/staff' },
  ];

  return (
    <div className="admin-layout">
      <nav className="admin-sidebar">
        <div className="admin-brand">MAGNET ADMIN</div>
        <div className="admin-nav-links">
          {navItems.map(item => (
            <Link 
              key={item.href} 
              href={item.href}
              className={`admin-nav-link ${pathname === item.href ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <main className="admin-content">
        {children}
      </main>
    </div>
  );
}
