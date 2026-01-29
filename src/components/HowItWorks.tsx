const steps = [
    {
        number: 1,
        title: 'Create Order',
        description: 'Pharmacy enters patient details and medication info',
    },
    {
        number: 2,
        title: 'Ready for Pickup',
        description: 'Mark orders ready and auto-assign to drivers',
    },
    {
        number: 3,
        title: 'Track Delivery',
        description: 'Real-time status updates with GPS tracking',
    },
    {
        number: 4,
        title: 'Proof of Delivery',
        description: 'Secure signature capture with verification',
    },
];

export default function HowItWorks() {
    return (
        <section className="section">
            <div className="container">
                <div className="text-center mb-8">
                    <h2>How It Works</h2>
                </div>

                <div className="grid md:grid-4">
                    {steps.map((step) => (
                        <div key={step.number} className="step">
                            <div className="step-number">{step.number}</div>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
