import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import Compliance from '@/components/Compliance';
import HowItWorks from '@/components/HowItWorks';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';

export default function Home() {
    return (
        <main>
            <Header />
            <Hero />
            <Features />
            <Compliance />
            <HowItWorks />
            <CTA />
            <Footer />
        </main>
    );
}
