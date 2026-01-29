import Link from 'next/link';
import { Truck } from 'lucide-react';

export default function Header() {
    return (
        <header className="navbar">
            <div className="container">
                <div className="navbar-inner">
                    <Link href="/" className="navbar-brand">
                        <div className="navbar-logo flex-center" style={{ background: 'linear-gradient(135deg, #2B3A67, #4DB8C6)', borderRadius: '12px' }}>
                            <Truck size={28} color="white" />
                        </div>
                        <div>
                            <div className="navbar-title">
                                <span className="brand-dark">Maison </span>
                                <span className="brand-teal">Rx</span>
                            </div>
                            <div className="navbar-tagline">Connecting Care to Your Door</div>
                        </div>
                    </Link>

                    <div className="navbar-actions">
                        <Link href="/login" className="text-gray font-medium">
                            Sign In
                        </Link>
                        <Link href="/signup" className="btn btn-primary">
                            Get Started
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
