'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { ArrowLeft, CheckCircle, AlertCircle, Eraser } from 'lucide-react';
import Link from 'next/link';

interface DeliveryDetails {
    id: string;
    patientName: string;
    patientDOB: string;
    medication: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    notes: string;
}

export default function DeliveryCompletion() {
    const params = useParams();
    const router = useRouter();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [delivery, setDelivery] = useState<DeliveryDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [dobInput, setDobInput] = useState('');
    const [dobVerified, setDobVerified] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDelivery();
    }, [params.id]);

    const fetchDelivery = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/deliveries/${params.id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setDelivery(data.delivery);
            }
        } catch (error) {
            console.error('Failed to fetch delivery:', error);
        } finally {
            setLoading(false);
        }
    };

    const verifyDOB = () => {
        if (delivery && dobInput === delivery.patientDOB) {
            setDobVerified(true);
            setError('');
        } else {
            setError('Date of birth does not match. Please verify with the patient.');
        }
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
        const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
        const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#000';
        ctx.lineTo(x, y);
        ctx.stroke();
    };

    const stopDrawing = () => {
        setIsDrawing(false);
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const handleComplete = async () => {
        if (!dobVerified) {
            setError('Please verify patient DOB first');
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;

        const signature = canvas.toDataURL('image/png');
        setSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/deliveries/${params.id}/complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    signature,
                    dobVerified: true,
                }),
            });

            if (res.ok) {
                router.push('/driver');
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to complete delivery');
            }
        } catch (err) {
            setError('Failed to complete delivery');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout role="driver">
                <div className="flex-center" style={{ padding: '4rem' }}>
                    <div className="spinner" />
                </div>
            </DashboardLayout>
        );
    }

    if (!delivery) {
        return (
            <DashboardLayout role="driver">
                <div className="text-center" style={{ padding: '4rem' }}>
                    <AlertCircle size={48} style={{ color: 'var(--color-error)', marginBottom: '1rem' }} />
                    <p>Delivery not found</p>
                    <Link href="/driver" className="btn btn-primary mt-4">
                        Back to Dashboard
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="driver">
            <div className="dashboard-header">
                <div className="flex items-center gap-4">
                    <Link href="/driver" className="btn btn-secondary btn-sm">
                        <ArrowLeft size={18} />
                    </Link>
                    <div>
                        <h1 className="dashboard-title">Complete Delivery</h1>
                        <p className="dashboard-subtitle">Verify patient and capture signature</p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="badge badge-red w-full mb-4" style={{ padding: '12px', justifyContent: 'center' }}>
                    {error}
                </div>
            )}

            <div className="grid md:grid-2 gap-6">
                {/* Delivery Info */}
                <div className="card">
                    <h3 className="mb-4">Delivery Details</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div>
                            <span className="text-sm text-gray">Patient</span>
                            <p className="font-semibold">{delivery.patientName}</p>
                        </div>
                        <div>
                            <span className="text-sm text-gray">Medication</span>
                            <p>{delivery.medication}</p>
                        </div>
                        <div>
                            <span className="text-sm text-gray">Address</span>
                            <p>{delivery.address}</p>
                            <p>{delivery.city}, {delivery.state} {delivery.zipCode}</p>
                        </div>
                        {delivery.notes && (
                            <div>
                                <span className="text-sm text-gray">Notes</span>
                                <p>{delivery.notes}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* DOB Verification */}
                <div className="card">
                    <h3 className="mb-4">Step 1: Verify Patient DOB</h3>
                    {dobVerified ? (
                        <div className="flex items-center gap-2" style={{ color: 'var(--color-success)' }}>
                            <CheckCircle size={24} />
                            <span className="font-semibold">DOB Verified</span>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-gray mb-4">
                                Ask the patient for their date of birth to verify identity.
                            </p>
                            <div className="form-group">
                                <label className="form-label">Patient Date of Birth</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    value={dobInput}
                                    onChange={(e) => setDobInput(e.target.value)}
                                />
                            </div>
                            <button className="btn btn-primary" onClick={verifyDOB}>
                                Verify DOB
                            </button>
                        </>
                    )}
                </div>

                {/* Signature Capture */}
                <div className="card" style={{ gridColumn: 'span 2' }}>
                    <div className="flex-between mb-4">
                        <h3>Step 2: Capture Signature</h3>
                        <button className="btn btn-secondary btn-sm" onClick={clearSignature}>
                            <Eraser size={16} />
                            Clear
                        </button>
                    </div>
                    <p className="text-sm text-gray mb-4">
                        Have the patient sign below to confirm receipt of medication.
                    </p>
                    <div style={{
                        border: '2px dashed var(--color-gray-300)',
                        borderRadius: 'var(--radius-lg)',
                        background: 'white',
                        marginBottom: '1rem'
                    }}>
                        <canvas
                            ref={canvasRef}
                            width={600}
                            height={200}
                            style={{ width: '100%', height: '200px', touchAction: 'none' }}
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                        />
                    </div>

                    <button
                        className="btn btn-primary btn-lg w-full"
                        onClick={handleComplete}
                        disabled={!dobVerified || submitting}
                    >
                        {submitting ? <div className="spinner" /> : <><CheckCircle size={20} /> Complete Delivery</>}
                    </button>
                </div>
            </div>
        </DashboardLayout>
    );
}
