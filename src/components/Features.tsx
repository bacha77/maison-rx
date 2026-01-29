import { Building2, Truck, Users } from 'lucide-react';

const features = [
    {
        icon: Building2,
        title: 'Pharmacy Portal',
        description: 'Create orders, upload bulk CSVs, track deliveries in real-time, and communicate with drivers.',
        color: 'blue',
    },
    {
        icon: Truck,
        title: 'Driver App',
        description: 'Simple ticket-based workflow with GPS navigation, signature capture, and status updates.',
        color: 'green',
    },
    {
        icon: Users,
        title: 'Admin Panel',
        description: 'Manage pharmacies, drivers, billing, and view complete audit logs for compliance.',
        color: 'purple',
    },
];

export default function Features() {
    return (
        <section className="section">
            <div className="container">
                <div className="text-center mb-8">
                    <h2>Everything You Need</h2>
                    <p className="text-lg mt-4">Complete tools for pharmacies, drivers, and administrators</p>
                </div>

                <div className="grid md:grid-3">
                    {features.map((feature) => (
                        <div key={feature.title} className="card">
                            <div className={`card-icon ${feature.color}`}>
                                <feature.icon size={32} />
                            </div>
                            <h3>{feature.title}</h3>
                            <p className="mt-2">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
