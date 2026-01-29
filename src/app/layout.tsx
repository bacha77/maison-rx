import '@/styles/globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Maison Rx - Connecting Care to Your Door',
    description: 'Secure medication delivery platform for pharmacies',
    openGraph: {
        title: 'Maison Rx - Connecting Care to Your Door',
        description: 'Secure medication delivery platform for pharmacies',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
