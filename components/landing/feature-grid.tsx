// components/landing/feature-grid.tsx — Feature highlights section
export function FeatureGrid() {
  const features = [
    {
      icon: '🔐',
      title: 'End-to-End Encryption',
      description: 'Every vote is encrypted with AES-256-GCM before storage. Even server admins cannot read your ballot.',
    },
    {
      icon: '🔀',
      title: 'Mixnet Anonymization',
      description: 'Votes are shuffled using a Fisher-Yates mixnet, breaking the link between voter identity and ballot.',
    },
    {
      icon: '✅',
      title: 'Verifiable Tallying',
      description: 'Cryptographic receipts let you verify your vote was counted without revealing your choice.',
    },
    {
      icon: '🛡️',
      title: 'Attack Detection',
      description: 'Built-in simulation of tampering and duplicate voting attacks with real-time detection.',
    },
    {
      icon: '📋',
      title: 'Full Audit Trail',
      description: 'Every action is logged with timestamps and severity levels for complete transparency.',
    },
    {
      icon: '🪪',
      title: 'Identity Verification',
      description: 'OTP-based authentication ensures only registered voters can participate, once per election.',
    },
  ];

  return (
    <section className="py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl font-bold gradient-cosmic-text">How It Works</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            PrivyVote implements a layered security architecture that ensures ballot secrecy,
            integrity, and verifiability at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group p-5 rounded-xl glass border border-border/50 hover:border-cosmic/30 transition-all duration-300 hover:scale-[1.02]"
            >
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-semibold text-foreground mb-1.5 group-hover:text-cosmic-light transition-colors">
                {feature.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
