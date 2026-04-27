// components/landing/hero.tsx — Landing page hero section
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useVoteStore } from '@/store';
import type { UserRole } from '@/types/vote';

const ROLES: Array<{
  role: UserRole;
  label: string;
  icon: string;
  description: string;
  href: string;
  color: string;
}> = [
  {
    role: 'voter',
    label: 'Cast Your Vote',
    icon: '🗳️',
    description: 'Authenticate and securely cast your encrypted ballot',
    href: '/vote',
    color: 'from-cosmic to-cosmic-dark',
  },
  {
    role: 'officer',
    label: 'Officer Dashboard',
    icon: '👮',
    description: 'Manage election phases, shuffle votes, and compute tally',
    href: '/dashboard',
    color: 'from-blue-500 to-blue-700',
  },
  {
    role: 'auditor',
    label: 'Audit & Verify',
    icon: '🔍',
    description: 'Review audit logs, verify integrity, and monitor security',
    href: '/audit',
    color: 'from-emerald-500 to-emerald-700',
  },
];

export function Hero() {
  const { setRole } = useVoteStore();

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 gradient-dark" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cosmic/8 rounded-full blur-[120px] animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-[100px] animate-float" style={{ animationDelay: '1.5s' }} />

      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-cosmic/20 animate-fadeIn">
          <span className="w-2 h-2 rounded-full bg-cosmic animate-pulse" />
          <span className="text-xs font-medium text-cosmic-light">Privacy-Preserving Voting Protocol</span>
        </div>

        {/* Title */}
        <div className="space-y-4 animate-slideUp">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
            <span className="gradient-cosmic-text">PrivyVote</span>
          </h1>
          <p className="text-xl sm:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Secure, verifiable remote voting with{' '}
            <span className="text-foreground font-medium">end-to-end encryption</span>,{' '}
            <span className="text-foreground font-medium">anonymization</span>, and{' '}
            <span className="text-foreground font-medium">attack detection</span>
          </p>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto animate-slideUp" style={{ animationDelay: '0.2s' }}>
          {ROLES.map((r) => (
            <Link
              key={r.role}
              href={r.href}
              onClick={() => setRole(r.role)}
              className="group relative p-5 rounded-2xl glass border border-border/50 hover:border-cosmic/40 transition-all duration-300 hover:scale-[1.03] hover:glow-cosmic-sm text-left"
            >
              <div className="text-3xl mb-3">{r.icon}</div>
              <h3 className="font-semibold text-foreground mb-1 group-hover:text-cosmic-light transition-colors">
                {r.label}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{r.description}</p>
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-cosmic-light">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </Link>
          ))}
        </div>

        {/* Tech badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 animate-fadeIn" style={{ animationDelay: '0.4s' }}>
          {['AES-256-GCM', 'SHA-256', 'Mixnet Shuffle', 'OTP Auth', 'Audit Logging'].map((tech) => (
            <span key={tech} className="px-3 py-1 rounded-full text-[11px] font-medium bg-muted/50 text-muted-foreground border border-border/50">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
