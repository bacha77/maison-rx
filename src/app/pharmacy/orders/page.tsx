'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import Link from 'next/link';
import { Plus, Search, Filter, Eye } from 'lucide-react';

interface Order {
    id: string;
    patientName: string;
    patientDOB: string;
    medication: string;
    address: string;
    city: string;
    status: string;
    priority: string;
    createdAt: string;
}

export default function PharmacyOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/orders', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setOrders(data.orders || []);
            }
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            order.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.medication.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const updateOrderStatus = async (orderId: string, newStatus: string) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/orders/${orderId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            }
        } catch (error) {
            console.error('Failed to update order:', error);
        }
    };

    return (
        <DashboardLayout role="pharmacy">
            <div className="dashboard-header">
                <div className="flex-between">
                    <div>
                        <h1 className="dashboard-title">Orders</h1>
                        <p className="dashboard-subtitle">Manage all prescription orders</p>
                    </div>
                    <Link href="/pharmacy/orders/new" className="btn btn-primary">
                        <Plus size={20} />
                        New Order
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
                        <input
                            type="text"
                            className="form-input"
                            style={{ paddingLeft: '40px' }}
                            placeholder="Search by patient or medication..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Filter size={18} style={{ color: 'var(--color-gray-400)' }} />
                        <select
                            className="form-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            style={{ width: 'auto' }}
                        >
                            <option value="all">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="ready">Ready</option>
                            <option value="assigned">Assigned</option>
                            <option value="picked_up">Picked Up</option>
                            <option value="in_transit">In Transit</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            <div className="card">
                {loading ? (
                    <div className="flex-center" style={{ padding: '2rem' }}>
                        <div className="spinner" />
                    </div>
                ) : filteredOrders.length > 0 ? (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Medication</th>
                                    <th>Address</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <div style={{ fontWeight: 500 }}>{order.patientName}</div>
                                            <div className="text-sm text-gray">DOB: {order.patientDOB}</div>
                                        </td>
                                        <td>{order.medication}</td>
                                        <td>
                                            <div className="text-sm">{order.address}</div>
                                            <div className="text-sm text-gray">{order.city}</div>
                                        </td>
                                        <td>
                                            <span className={`badge ${order.priority === 'urgent' ? 'badge-red' : order.priority === 'scheduled' ? 'badge-blue' : 'badge-gray'}`}>
                                                {order.priority}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge status-${order.status}`}>
                                                {order.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {order.status === 'pending' && (
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => updateOrderStatus(order.id, 'ready')}
                                                    >
                                                        Mark Ready
                                                    </button>
                                                )}
                                                <Link href={`/pharmacy/orders/${order.id}`} className="btn btn-sm btn-secondary">
                                                    <Eye size={16} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center text-gray" style={{ padding: '2rem' }}>
                        <p>No orders found matching your criteria.</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
