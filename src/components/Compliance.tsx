import { CheckCircle2 } from 'lucide-react';

const complianceItems = [
    'HIPAA-compliant audit logging for every action',
    'Secure signature capture with GPS verification',
    'Patient DOB verification before delivery',
    'Temperature-sensitive medication tracking',
    'Complete chain of custody documentation',
    'Role-based access control',
];

const stats = [
    { value: '99.8%', label: 'On-time delivery rate' },
    { value: '<15min', label: 'Average pickup time' },
    { value: '100%', label: 'Audit compliance' },
];

export default function Compliance() {
    return (
        <section className="section" style={{ background: 'var(--color-gray-50)' }}>
            <div className="container">
                <div className="grid md:grid-2" style={{ alignItems: 'center', gap: '3rem' }}>
                    <div>
                        <h2 className="mb-6">Built for Compliance</h2>
                        <div className="checklist">
                            {complianceItems.map((item) => (
                                <div key={item} className="checklist-item">
                                    <CheckCircle2 size={20} className="checklist-icon" />
                                    <span className="checklist-text">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '2rem', boxShadow: 'var(--shadow-lg)' }}>
                        <div className="stats-grid">
                            {stats.map((stat) => (
                                <div key={stat.label} className="stat-item">
                                    <div className="stat-value">{stat.value}</div>
                                    <div className="stat-label">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
