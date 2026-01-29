'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Truck, Mail, Lock, User, Phone, Building2 } from 'lucide-react';

export default function SignupPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'pharmacy',
        pharmacyName: '',
        pharmacyAddress: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            // Store token and redirect
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            switch (data.user.role) {
                case 'pharmacy':
                    router.push('/pharmacy');
                    break;
                case 'driver':
                    router.push('/driver');
                    break;
                default:
                    router.push('/');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card animate-fadeIn" style={{ maxWidth: '480px' }}>
                <div className="auth-header">
                    <div className="auth-logo flex-center" style={{ background: 'linear-gradient(135deg, #2B3A67, #4DB8C6)', borderRadius: '16px' }}>
                        <Truck size={32} color="white" />
                    </div>
                    <h1 className="auth-title">Create an account</h1>
                    <p className="auth-subtitle">Join Maison Rx today</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && (
                        <div className="badge badge-red w-full mb-4" style={{ padding: '12px', justifyContent: 'center' }}>
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">I am a...</label>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                type="button"
                                className={`btn ${formData.role === 'pharmacy' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ flex: 1 }}
                                onClick={() => setFormData({ ...formData, role: 'pharmacy' })}
                            >
                                <Building2 size={18} />
                                Pharmacy
                            </button>
                            <button
                                type="button"
                                className={`btn ${formData.role === 'driver' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ flex: 1 }}
                                onClick={() => setFormData({ ...formData, role: 'driver' })}
                            >
                                <Truck size={18} />
                                Driver
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="name">Full Name</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
                            <input
                                id="name"
                                type="text"
                                className="form-input"
                                style={{ paddingLeft: '40px' }}
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
                            <input
                                id="email"
                                type="email"
                                className="form-input"
                                style={{ paddingLeft: '40px' }}
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="phone">Phone Number</label>
                        <div style={{ position: 'relative' }}>
                            <Phone size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
                            <input
                                id="phone"
                                type="tel"
                                className="form-input"
                                style={{ paddingLeft: '40px' }}
                                placeholder="Enter your phone number"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>
                    </div>

                    {formData.role === 'pharmacy' && (
                        <>
                            <div className="form-group">
                                <label className="form-label" htmlFor="pharmacyName">Pharmacy Name</label>
                                <input
                                    id="pharmacyName"
                                    type="text"
                                    className="form-input"
                                    placeholder="Enter pharmacy name"
                                    value={formData.pharmacyName}
                                    onChange={(e) => setFormData({ ...formData, pharmacyName: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="pharmacyAddress">Pharmacy Address</label>
                                <input
                                    id="pharmacyAddress"
                                    type="text"
                                    className="form-input"
                                    placeholder="Enter pharmacy address"
                                    value={formData.pharmacyAddress}
                                    onChange={(e) => setFormData({ ...formData, pharmacyAddress: e.target.value })}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
                            <input
                                id="password"
                                type="password"
                                className="form-input"
                                style={{ paddingLeft: '40px' }}
                                placeholder="Create a password (min 8 characters)"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                minLength={8}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-400)' }} />
                            <input
                                id="confirmPassword"
                                type="password"
                                className="form-input"
                                style={{ paddingLeft: '40px' }}
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
                        {loading ? <div className="spinner" /> : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account?{' '}
                    <Link href="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
}
