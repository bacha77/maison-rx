'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Package, MapPin, Clock, CheckCircle, Navigation } from 'lucide-react';

interface Delivery {
    id: string;
    orderId: string;
    patientName: string;
    medication: string;
    address: string;
    city: string;
    state: string;
    status: string;
    priority: string;
}

export default function DriverDashboard() {
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [stats, setStats] = useState({
        assigned: 0,
        inProgress: 0,
        completed: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDeliveries();
    }, []);

    const fetchDeliveries = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/deliveries', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setDeliveries(data.deliveries || []);
                setStats(data.stats || stats);
            }
        } catch (error) {
            console.error('Failed to fetch deliveries:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateDeliveryStatus = async (deliveryId: string, newStatus: string) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/deliveries/${deliveryId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: newStatus }),
            });
            fetchDeliveries();
        } catch (error) {
            console.error('Failed to update delivery:', error);
        }
    };

    const statCards = [
        { label: 'Assigned', value: stats.assigned, icon: Package, color: 'var(--color-info)' },
        { label: 'In Progress', value: stats.inProgress, icon: Clock, color: 'var(--color-warning)' },
        { label: 'Completed Today', value: stats.completed, icon: CheckCircle, color: 'var(--color-success)' },
    ];

    return (
        <DashboardLayout role="driver">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Driver Dashboard</h1>
                <p className="dashboard-subtitle">Your assigned deliveries</p>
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

            {/* Active Deliveries */}
            <div className="card">
                <h3 className="mb-4">Active Deliveries</h3>

                {loading ? (
                    <div className="flex-center" style={{ padding: '2rem' }}>
                        <div className="spinner" />
                    </div>
                ) : deliveries.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {deliveries.map((delivery) => (
                            <div
                                key={delivery.id}
                                className="card"
                                style={{
                                    padding: '1rem',
                                    border: delivery.priority === 'urgent' ? '2px solid var(--color-error)' : undefined
                                }}
                            >
                                <div className="flex-between mb-2">
                                    <div>
                                        <span className="font-semibold">{delivery.patientName}</span>
                                        {delivery.priority === 'urgent' && (
                                            <span className="badge badge-red ml-2">URGENT</span>
                                        )}
                                    </div>
                                    <span className={`badge status-${delivery.status}`}>
                                        {delivery.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <div className="text-sm text-gray mb-2">
                                    <strong>Medication:</strong> {delivery.medication}
                                </div>

                                <div className="flex items-center gap-2 text-sm text-gray mb-4">
                                    <MapPin size={16} />
                                    {delivery.address}, {delivery.city}, {delivery.state}
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    <a
                                        href={`https://maps.google.com/?q=${encodeURIComponent(delivery.address + ', ' + delivery.city + ', ' + delivery.state)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-secondary btn-sm"
                                    >
                                        <Navigation size={16} />
                                        Navigate
                                    </a>

                                    {delivery.status === 'assigned' && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => updateDeliveryStatus(delivery.id, 'picked_up')}
                                        >
                                            Mark Picked Up
                                        </button>
                                    )}

                                    {delivery.status === 'picked_up' && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => updateDeliveryStatus(delivery.id, 'in_transit')}
                                        >
                                            Start Delivery
                                        </button>
                                    )}

                                    {delivery.status === 'in_transit' && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => updateDeliveryStatus(delivery.id, 'arrived')}
                                        >
                                            Arrived
                                        </button>
                                    )}

                                    {delivery.status === 'arrived' && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => window.location.href = `/driver/delivery/${delivery.id}`}
                                        >
                                            Complete Delivery
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray" style={{ padding: '2rem' }}>
                        <Package size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>No active deliveries. Check back soon!</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
