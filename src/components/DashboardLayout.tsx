'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Package,
    Plus,
    Settings,
    LogOut,
    Truck,
    Menu,
    X
} from 'lucide-react';

interface DashboardLayoutProps {
    children: React.ReactNode;
    role: 'pharmacy' | 'driver' | 'admin';
}

const navItems = {
    pharmacy: [
        { href: '/pharmacy', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/pharmacy/orders', label: 'Orders', icon: Package },
        { href: '/pharmacy/orders/new', label: 'New Order', icon: Plus },
        { href: '/pharmacy/settings', label: 'Settings', icon: Settings },
    ],
    driver: [
        { href: '/driver', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/driver/deliveries', label: 'Deliveries', icon: Package },
        { href: '/driver/settings', label: 'Settings', icon: Settings },
    ],
    admin: [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/admin/users', label: 'Users', icon: Package },
        { href: '/admin/audit', label: 'Audit Log', icon: Package },
        { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
};

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const items = navItems[role];

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    return (
        <div className="dashboard">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="mobile-overlay"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        zIndex: 40,
                    }}
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className="sidebar"
                style={{
                    position: 'fixed',
                    left: sidebarOpen ? 0 : '-250px',
                    top: 0,
                    bottom: 0,
                    zIndex: 50,
                    transition: 'left 0.3s ease',
                }}
            >
                <div className="flex-between">
                    <div className="navbar-brand" style={{ padding: 0 }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            background: 'linear-gradient(135deg, #2B3A67, #4DB8C6)',
                            borderRadius: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Truck size={22} color="white" />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '1.125rem' }}>Maison Rx</span>
                    </div>
                    <button
                        className="md:hidden"
                        onClick={() => setSidebarOpen(false)}
                        style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                    >
                        <X size={24} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {items.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
                    <button
                        onClick={handleLogout}
                        className="sidebar-link w-full"
                        style={{ border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                    >
                        <LogOut size={20} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="dashboard-main" style={{ marginLeft: 0 }}>
                {/* Mobile Header */}
                <div
                    className="mobile-header"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        marginBottom: '1.5rem',
                        paddingBottom: '1rem',
                        borderBottom: '1px solid var(--color-gray-200)',
                    }}
                >
                    <button
                        onClick={() => setSidebarOpen(true)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
                    >
                        <Menu size={24} />
                    </button>
                    <div className="navbar-brand" style={{ padding: 0 }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            background: 'linear-gradient(135deg, #2B3A67, #4DB8C6)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <Truck size={20} color="white" />
                        </div>
                        <span style={{ fontWeight: 700 }}>Maison Rx</span>
                    </div>
                </div>

                {children}
            </div>

            <style jsx global>{`
        @media (min-width: 1024px) {
          .sidebar {
            position: relative !important;
            left: 0 !important;
            display: block !important;
          }
          .dashboard-main {
            margin-left: 0 !important;
          }
          .mobile-header {
            display: none !important;
          }
          .mobile-overlay {
            display: none !important;
          }
        }
      `}</style>
        </div>
    );
}
