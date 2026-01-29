import Link from 'next/link';
import { Shield, Phone } from 'lucide-react';

export default function Hero() {
    return (
        <section className="hero">
            <div className="container">
                <div className="hero-content">
                    <div className="badge badge-blue mb-6" style={{ display: 'inline-flex' }}>
                        <Shield size={16} />
                        HIPAA Compliant
                    </div>

                    <h1>Secure Medication Delivery for Pharmacies</h1>

                    <p>
                        A trusted 3PL platform connecting pharmacies with certified drivers
                        for safe, compliant, and timely prescription deliveries.
                    </p>

                    <div className="hero-actions">
                        <Link href="/signup" className="btn btn-primary btn-lg">
                            Start Delivering Today
                        </Link>
                        <a href="tel:+18005550199" className="btn btn-secondary btn-lg">
                            <Phone size={20} />
                            Contact Sales
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
