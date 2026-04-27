// components/layout/navbar.tsx — Top navigation bar
'use client';

import Link from 'next/link';
import { useVoteStore } from '@/store';
import { ElectionPhaseBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/vote';

const NAV_LINKS: Record<UserRole, Array<{ href: string; label: string; icon: string }>> = {
  voter: [
    { href: '/vote', label: 'Vote', icon: '🗳️' },
  ],
  officer: [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/attack', label: 'Security', icon: '🛡️' },
  ],
  auditor: [
    { href: '/audit', label: 'Audit Logs', icon: '📋' },
    { href: '/dashboard', label: 'Results', icon: '📊' },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  voter: 'Voter',
  officer: 'Election Officer',
  auditor: 'Auditor',
};

export function Navbar() {
  const { role, setRole, electionPhase, resetSession } = useVoteStore();

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    resetSession();
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-strong border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group" onClick={resetSession}>
            <div className="w-9 h-9 rounded-lg gradient-cosmic flex items-center justify-center shadow-lg glow-cosmic-sm group-hover:scale-105 transition-transform">
              <span className="text-lg">🔒</span>
            </div>
            <div>
              <span className="font-bold text-base tracking-tight gradient-cosmic-text">
                PrivyVote
              </span>
              <span className="hidden sm:block text-[10px] text-muted-foreground -mt-0.5">
                Privacy-Preserving Voting
              </span>
            </div>
          </Link>

          {/* Center: Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS[role]?.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right: Status + Role */}
          <div className="flex items-center gap-3">
            <ElectionPhaseBadge phase={electionPhase} />

            {/* Role switcher */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border border-border hover:border-cosmic/40 transition-all">
                <span className="text-xs text-muted-foreground">Role:</span>
                <span className="font-medium text-cosmic-light">{ROLE_LABELS[role]}</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-muted-foreground">
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <div className="absolute right-0 top-full mt-1 w-48 py-1 glass-strong rounded-xl border border-border shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                {(Object.keys(NAV_LINKS) as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRoleChange(r)}
                    className={cn(
                      'w-full text-left px-4 py-2 text-sm transition-colors flex items-center gap-2',
                      role === r
                        ? 'text-cosmic bg-cosmic/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    )}
                  >
                    <span className="text-base">
                      {r === 'voter' ? '🧑' : r === 'officer' ? '👮' : '🔍'}
                    </span>
                    {ROLE_LABELS[r]}
                    {role === r && <span className="ml-auto text-xs">✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile nav links */}
            <div className="flex md:hidden items-center gap-1">
              {NAV_LINKS[role]?.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
                  title={link.label}
                >
                  <span className="text-lg">{link.icon}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
