import Link from 'next/link';

export default function CTA() {
    return (
        <section className="cta-section">
            <div className="container">
                <h2>Ready to streamline your deliveries?</h2>
                <p>Join pharmacies already using Maison Rx</p>
                <Link href="/signup" className="btn btn-lg">
                    Get Started Free
                </Link>
            </div>
        </section>
    );
}
