// components/vote/confirmation-modal.tsx — "Are you sure?" confirmation
'use client';

import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { getCandidateById } from '@/lib/candidates';
import { cn } from '@/lib/utils';

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  candidateId: string;
  loading?: boolean;
}

export function ConfirmationModal({
  open,
  onClose,
  onConfirm,
  candidateId,
  loading,
}: ConfirmationModalProps) {
  const candidate = getCandidateById(candidateId);
  if (!candidate) return null;

  return (
    <Modal open={open} onClose={onClose} title="Confirm Your Vote">
      <div className="space-y-5">
        {/* Selected candidate display */}
        <div className={cn(
          'p-4 rounded-xl border-2 border-cosmic/30 bg-cosmic/5',
          'flex items-center gap-4'
        )}>
          <div className={cn(
            'w-16 h-16 rounded-xl flex items-center justify-center text-3xl bg-gradient-to-br shadow-lg',
            candidate.color
          )}>
            {candidate.symbol}
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{candidate.name}</p>
            <p className="text-sm text-muted-foreground">{candidate.party}</p>
          </div>
        </div>

        {/* Warning */}
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <p className="text-sm text-amber-400">
            ⚠️ This action is irreversible. Once cast, your vote will be encrypted
            and cannot be changed or recalled.
          </p>
        </div>

        {/* Security info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="text-emerald-400">🔒</span> End-to-end AES-256-GCM encryption
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="text-emerald-400">🔀</span> Anonymized via mixnet shuffle
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="text-emerald-400">🧾</span> Verifiable receipt provided
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 h-11 rounded-xl"
            disabled={loading}
          >
            Go Back
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 h-11 gradient-cosmic text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
                </svg>
                Encrypting...
              </span>
            ) : (
              'Cast My Vote 🗳️'
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
