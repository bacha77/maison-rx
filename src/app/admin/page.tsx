'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Users, Building2, Truck, Package, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalPharmacies: 0,
        totalDrivers: 0,
        totalOrders: 0,
        ordersToday: 0,
        deliveriesCompleted: 0,
        deliveryRate: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/admin/stats', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Pharmacies', value: stats.totalPharmacies, icon: Building2, color: 'var(--color-primary)' },
        { label: 'Drivers', value: stats.totalDrivers, icon: Truck, color: 'var(--color-success)' },
        { label: 'Total Orders', value: stats.totalOrders, icon: Package, color: 'var(--color-info)' },
        { label: 'Orders Today', value: stats.ordersToday, icon: TrendingUp, color: 'var(--color-warning)' },
    ];

    return (
        <DashboardLayout role="admin">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Admin Dashboard</h1>
                <p className="dashboard-subtitle">System overview and management</p>
            </div>

            {loading ? (
                <div className="flex-center" style={{ padding: '4rem' }}>
                    <div className="spinner" />
                </div>
            ) : (
                <>
                    {/* Stats */}
                    <div className="stat-cards">
                        {statCards.map((stat) => (
                            <div key={stat.label} className="stat-card">
                                <div className="flex-between mb-2">
                                    <stat.icon size={24} style={{ color: stat.color }} />
                                </div>
                                <div className="stat-card-value">{stat.value}</div>
                                <div className="stat-card-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Quick Stats */}
                    <div className="grid md:grid-2 gap-6">
                        <div className="card">
                            <h3 className="mb-4">Delivery Performance</h3>
                            <div className="stat-item">
                                <div className="stat-value">{stats.deliveryRate}%</div>
                                <div className="stat-label">On-time delivery rate</div>
                            </div>
                            <div className="mt-4">
                                <div style={{
                                    height: '8px',
                                    background: 'var(--color-gray-200)',
                                    borderRadius: '4px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${stats.deliveryRate}%`,
                                        height: '100%',
                                        background: 'var(--color-success)',
                                        transition: 'width 0.5s ease'
                                    }} />
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <h3 className="mb-4">Today's Summary</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div className="flex-between">
                                    <span className="text-gray">Orders Created</span>
                                    <span className="font-semibold">{stats.ordersToday}</span>
                                </div>
                                <div className="flex-between">
                                    <span className="text-gray">Deliveries Completed</span>
                                    <span className="font-semibold">{stats.deliveriesCompleted}</span>
                                </div>
                                <div className="flex-between">
                                    <span className="text-gray">Active Drivers</span>
                                    <span className="font-semibold">{stats.totalDrivers}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}
