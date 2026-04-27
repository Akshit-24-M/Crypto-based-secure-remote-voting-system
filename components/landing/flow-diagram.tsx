// components/landing/flow-diagram.tsx — Visual voting flow
export function FlowDiagram() {
  const steps = [
    { icon: '🪪', label: 'Authenticate', detail: 'OTP verification' },
    { icon: '🗳️', label: 'Cast Vote', detail: 'Select candidate' },
    { icon: '🔐', label: 'Encrypt', detail: 'AES-256-GCM' },
    { icon: '💾', label: 'Store', detail: 'Encrypted ledger' },
    { icon: '🔀', label: 'Shuffle', detail: 'Mixnet anonymize' },
    { icon: '📊', label: 'Tally', detail: 'Count & verify' },
  ];

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl font-bold gradient-cosmic-text">Voting Flow</h2>
          <p className="text-muted-foreground">
            End-to-end journey from authentication to verified results
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {steps.map((step, i) => (
            <div key={step.label} className="flex items-center">
              <div className="flex flex-col items-center text-center p-4 rounded-xl glass border border-border/50 w-28 hover:border-cosmic/30 transition-all duration-300 group">
                <span className="text-2xl mb-2 group-hover:scale-110 transition-transform">
                  {step.icon}
                </span>
                <span className="text-xs font-semibold text-foreground">{step.label}</span>
                <span className="text-[10px] text-muted-foreground mt-0.5">{step.detail}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="text-cosmic/50 mx-1 hidden sm:block">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M7 4L13 10L7 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
