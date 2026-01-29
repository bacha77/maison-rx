import { Truck } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-inner">
                    <div className="footer-brand">
                        <div className="footer-icon">
                            <Truck size={20} />
                        </div>
                        <span className="font-bold" style={{ color: 'white', fontSize: '1.125rem' }}>
                            Maison Rx
                        </span>
                    </div>
                    <p className="footer-text">
                        © 2026 Maison Rx. HIPAA Compliant Medication Delivery.
                    </p>
                </div>
            </div>
        </footer>
    );
}
