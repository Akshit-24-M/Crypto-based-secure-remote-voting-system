// components/vote/receipt.tsx — Vote receipt display
'use client';

import type { VoteReceipt } from '@/types/vote';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ReceiptProps {
  receipt: VoteReceipt;
}

export function Receipt({ receipt }: ReceiptProps) {
  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-slideUp">
      {/* Success banner */}
      <div className="text-center space-y-3">
        <div className="w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/30 flex items-center justify-center mx-auto animate-scaleIn glow-success">
          <span className="text-4xl">✅</span>
        </div>
        <h2 className="text-2xl font-bold gradient-cosmic-text">Vote Cast Successfully!</h2>
        <p className="text-muted-foreground text-sm">
          Your vote has been securely encrypted and recorded
        </p>
      </div>

      {/* Receipt card */}
      <Card variant="glass" glow>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <span>🧾</span> Digital Receipt
          </CardTitle>
          <CardDescription>Keep this receipt for verification</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2.5">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-xs text-muted-foreground">Receipt Hash</span>
              <span className="font-mono text-sm text-cosmic-light font-semibold tracking-wider">
                {receipt.receiptHash}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-xs text-muted-foreground">Timestamp</span>
              <span className="text-xs text-foreground">
                {new Date(receipt.timestamp).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-start py-2 border-b border-border/50">
              <span className="text-xs text-muted-foreground">Encrypted Payload</span>
              <span className="font-mono text-[10px] text-muted-foreground max-w-[180px] text-right break-all">
                {receipt.encryptedPreview}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-xs text-muted-foreground">Status</span>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                Encrypted & Stored
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security assurances */}
      <Card variant="default" className="bg-cosmic/5 border-cosmic/15">
        <CardContent className="pt-5 space-y-2">
          <p className="text-xs text-muted-foreground">
            🔒 Your vote is encrypted with <strong className="text-foreground">AES-256-GCM</strong> and
            cannot be decrypted until the official tally.
          </p>
          <p className="text-xs text-muted-foreground">
            🔀 Before counting, all votes will be <strong className="text-foreground">shuffled via mixnet</strong> to
            break the link between your identity and your vote.
          </p>
          <p className="text-xs text-muted-foreground">
            🧾 Your receipt hash allows you to verify your vote was counted without revealing your choice.
          </p>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex gap-3">
        <Link href="/" className="flex-1">
          <Button variant="outline" className="w-full h-11 rounded-xl">
            ← Home
          </Button>
        </Link>
        <Link href="/dashboard" className="flex-1">
          <Button className="w-full h-11 gradient-cosmic text-white rounded-xl hover:opacity-90 transition-opacity">
            View Results →
          </Button>
        </Link>
      </div>
    </div>
  );
}
