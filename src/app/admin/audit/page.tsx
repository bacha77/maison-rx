'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Search, Filter, Clock } from 'lucide-react';

interface AuditEntry {
    id: string;
    userId: string;
    userName: string;
    action: string;
    entity: string;
    entityId: string;
    details: string;
    createdAt: string;
}

export default function AdminAudit() {
    const [logs, setLogs] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [actionFilter, setActionFilter] = useState('all');

    useEffect(() => {
        fetchAuditLogs();
    }, []);

    const fetchAuditLogs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/admin/audit', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs || []);
            }
        } catch (error) {
            console.error('Failed to fetch audit logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = logs.filter((log) => {
        const matchesSearch =
            log.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.action.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesAction = actionFilter === 'all' || log.action.includes(actionFilter);
        return matchesSearch && matchesAction;
    });

    const getActionColor = (action: string) => {
        if (action.includes('LOGIN')) return 'badge-blue';
        if (action.includes('REGISTER')) return 'badge-green';
        if (action.includes('CREATE')) return 'badge-green';
        if (action.includes('UPDATE')) return 'badge-yellow';
        if (action.includes('DELETE')) return 'badge-red';
        return 'badge-gray';
    };

    return (
        <DashboardLayout role="admin">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Audit Log</h1>
                <p className="dashboard-subtitle">HIPAA-compliant activity tracking</p>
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
                            placeholder="Search by user or action..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Filter size={18} style={{ color: 'var(--color-gray-400)' }} />
                        <select
                            className="form-select"
                            value={actionFilter}
                            onChange={(e) => setActionFilter(e.target.value)}
                            style={{ width: 'auto' }}
                        >
                            <option value="all">All Actions</option>
                            <option value="LOGIN">Logins</option>
                            <option value="REGISTER">Registrations</option>
                            <option value="CREATE">Creates</option>
                            <option value="UPDATE">Updates</option>
                            <option value="DELETE">Deletes</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Audit Log Table */}
            <div className="card">
                {loading ? (
                    <div className="flex-center" style={{ padding: '2rem' }}>
                        <div className="spinner" />
                    </div>
                ) : filteredLogs.length > 0 ? (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Timestamp</th>
                                    <th>User</th>
                                    <th>Action</th>
                                    <th>Entity</th>
                                    <th>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <Clock size={14} style={{ color: 'var(--color-gray-400)' }} />
                                                <span className="text-sm">
                                                    {new Date(log.createdAt).toLocaleString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td>{log.userName || 'System'}</td>
                                        <td>
                                            <span className={`badge ${getActionColor(log.action)}`}>
                                                {log.action.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="text-sm text-gray">{log.entity}</span>
                                            {log.entityId && (
                                                <span className="text-sm text-gray"> #{log.entityId.slice(0, 8)}</span>
                                            )}
                                        </td>
                                        <td>
                                            <span className="text-sm text-gray">
                                                {log.details ? JSON.stringify(JSON.parse(log.details)).slice(0, 50) : '-'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center text-gray" style={{ padding: '2rem' }}>
                        <p>No audit logs found.</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
