'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function NewOrder() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        patientName: '',
        patientDOB: '',
        patientPhone: '',
        medication: '',
        instructions: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        priority: 'standard',
        scheduledDate: '',
        notes: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to create order');
            }

            router.push('/pharmacy/orders');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <DashboardLayout role="pharmacy">
            <div className="dashboard-header">
                <div className="flex items-center gap-4">
                    <Link href="/pharmacy/orders" className="btn btn-secondary btn-sm">
                        <ArrowLeft size={18} />
                    </Link>
                    <div>
                        <h1 className="dashboard-title">Create New Order</h1>
                        <p className="dashboard-subtitle">Enter patient and delivery information</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {error && (
                    <div className="badge badge-red w-full mb-4" style={{ padding: '12px', justifyContent: 'center' }}>
                        {error}
                    </div>
                )}

                <div className="grid md:grid-2 gap-6">
                    {/* Patient Information */}
                    <div className="card">
                        <h3 className="mb-4">Patient Information</h3>

                        <div className="form-group">
                            <label className="form-label" htmlFor="patientName">Patient Name *</label>
                            <input
                                id="patientName"
                                name="patientName"
                                type="text"
                                className="form-input"
                                placeholder="Enter patient full name"
                                value={formData.patientName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="patientDOB">Date of Birth *</label>
                            <input
                                id="patientDOB"
                                name="patientDOB"
                                type="date"
                                className="form-input"
                                value={formData.patientDOB}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="patientPhone">Phone Number</label>
                            <input
                                id="patientPhone"
                                name="patientPhone"
                                type="tel"
                                className="form-input"
                                placeholder="(555) 555-5555"
                                value={formData.patientPhone}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Medication Information */}
                    <div className="card">
                        <h3 className="mb-4">Medication Details</h3>

                        <div className="form-group">
                            <label className="form-label" htmlFor="medication">Medication *</label>
                            <input
                                id="medication"
                                name="medication"
                                type="text"
                                className="form-input"
                                placeholder="Enter medication name and dosage"
                                value={formData.medication}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="instructions">Special Instructions</label>
                            <textarea
                                id="instructions"
                                name="instructions"
                                className="form-textarea"
                                placeholder="Any special handling or delivery instructions"
                                value={formData.instructions}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="priority">Priority</label>
                            <select
                                id="priority"
                                name="priority"
                                className="form-select"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="standard">Standard</option>
                                <option value="urgent">Urgent</option>
                                <option value="scheduled">Scheduled</option>
                            </select>
                        </div>

                        {formData.priority === 'scheduled' && (
                            <div className="form-group">
                                <label className="form-label" htmlFor="scheduledDate">Scheduled Date</label>
                                <input
                                    id="scheduledDate"
                                    name="scheduledDate"
                                    type="datetime-local"
                                    className="form-input"
                                    value={formData.scheduledDate}
                                    onChange={handleChange}
                                />
                            </div>
                        )}
                    </div>

                    {/* Delivery Address */}
                    <div className="card" style={{ gridColumn: 'span 2' }}>
                        <h3 className="mb-4">Delivery Address</h3>

                        <div className="form-group">
                            <label className="form-label" htmlFor="address">Street Address *</label>
                            <input
                                id="address"
                                name="address"
                                type="text"
                                className="form-input"
                                placeholder="123 Main Street, Apt 4B"
                                value={formData.address}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="grid md:grid-3" style={{ gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="city">City *</label>
                                <input
                                    id="city"
                                    name="city"
                                    type="text"
                                    className="form-input"
                                    placeholder="City"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="state">State *</label>
                                <input
                                    id="state"
                                    name="state"
                                    type="text"
                                    className="form-input"
                                    placeholder="State"
                                    value={formData.state}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="zipCode">ZIP Code *</label>
                                <input
                                    id="zipCode"
                                    name="zipCode"
                                    type="text"
                                    className="form-input"
                                    placeholder="12345"
                                    value={formData.zipCode}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="notes">Delivery Notes</label>
                            <textarea
                                id="notes"
                                name="notes"
                                className="form-textarea"
                                placeholder="Gate code, building entrance, etc."
                                value={formData.notes}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <Link href="/pharmacy/orders" className="btn btn-secondary">
                        Cancel
                    </Link>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                        {loading ? <div className="spinner" /> : <><Save size={20} /> Create Order</>}
                    </button>
                </div>
            </form>
        </DashboardLayout>
    );
}
