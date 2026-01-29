'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import { Package, Clock, Truck, CheckCircle, Plus, ArrowRight } from 'lucide-react';

interface Order {
    id: string;
    patientName: string;
    medication: string;
    status: string;
    createdAt: string;
}

export default function PharmacyDashboard() {
    const [stats, setStats] = useState({
        pending: 0,
        ready: 0,
        inTransit: 0,
        delivered: 0,
    });
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/orders?limit=5', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setRecentOrders(data.orders || []);
                setStats(data.stats || stats);
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { label: 'Pending', value: stats.pending, icon: Clock, color: 'var(--color-gray-500)' },
        { label: 'Ready', value: stats.ready, icon: Package, color: 'var(--color-info)' },
        { label: 'In Transit', value: stats.inTransit, icon: Truck, color: 'var(--color-warning)' },
        { label: 'Delivered', value: stats.delivered, icon: CheckCircle, color: 'var(--color-success)' },
    ];

    return (
        <DashboardLayout role="pharmacy">
            <div className="dashboard-header">
                <div className="flex-between">
                    <div>
                        <h1 className="dashboard-title">Pharmacy Dashboard</h1>
                        <p className="dashboard-subtitle">Manage your prescription deliveries</p>
                    </div>
                    <Link href="/pharmacy/orders/new" className="btn btn-primary">
                        <Plus size={20} />
                        New Order
                    </Link>
                </div>
            </div>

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

            {/* Recent Orders */}
            <div className="card">
                <div className="flex-between mb-4">
                    <h3>Recent Orders</h3>
                    <Link href="/pharmacy/orders" className="btn btn-sm btn-secondary">
                        View All
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {loading ? (
                    <div className="flex-center" style={{ padding: '2rem' }}>
                        <div className="spinner" />
                    </div>
                ) : recentOrders.length > 0 ? (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Medication</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>{order.patientName}</td>
                                        <td>{order.medication}</td>
                                        <td>
                                            <span className={`badge status-${order.status}`}>
                                                {order.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center text-gray" style={{ padding: '2rem' }}>
                        <Package size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>No orders yet. Create your first order to get started.</p>
                        <Link href="/pharmacy/orders/new" className="btn btn-primary mt-4">
                            <Plus size={18} />
                            Create Order
                        </Link>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
