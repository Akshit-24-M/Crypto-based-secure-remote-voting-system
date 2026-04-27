// app/api/attack/tamper/route.ts — Simulate vote tampering attack
import { NextResponse } from 'next/server';
import {
  getEncryptedVotes,
  tamperWithVote,
  addAuditLog,
  incrementAttacksAttempted,
  incrementAttacksDetected,
} from '@/lib/data-store';
import { verifyVoteIntegrity } from '@/lib/crypto';

export async function POST() {
  try {
    incrementAttacksAttempted();

    const votes = getEncryptedVotes();
    if (votes.length === 0) {
      return NextResponse.json(
        { error: 'No votes to tamper with. Cast some votes first.' },
        { status: 400 }
      );
    }

    // Pick a random vote to tamper with
    const targetIndex = Math.floor(Math.random() * votes.length);
    const originalVote = votes[targetIndex]!;

    addAuditLog(
      'ATTACK_TAMPER_START',
      `Tamper attack initiated on vote ${originalVote.id}`,
      'critical',
      'attack'
    );

    // Tamper with the vote (corrupt the encrypted payload)
    const tamperedVote = tamperWithVote(targetIndex);

    if (!tamperedVote) {
      return NextResponse.json({ error: 'Failed to simulate tampering' }, { status: 500 });
    }

    // Now verify integrity — this should FAIL because we tampered with it
    const integrityValid = verifyVoteIntegrity(
      tamperedVote.encryptedPayload,
      tamperedVote.iv,
      tamperedVote.tag
    );

    const detected = !integrityValid;
    if (detected) {
      incrementAttacksDetected();
    }

    addAuditLog(
      'ATTACK_TAMPER_RESULT',
      detected
        ? `DETECTED: Tampered vote ${tamperedVote.id} failed AES-GCM integrity check. Attack neutralized.`
        : `UNDETECTED: Tampering was not caught (this should not happen with proper crypto).`,
      detected ? 'success' : 'critical',
      'attack'
    );

    return NextResponse.json({
      success: true,
      attack: {
        type: 'tamper' as const,
        success: false, // Tampering always "fails" because it gets detected
        detected,
        message: detected
          ? '🛡️ Attack Detected! The AES-256-GCM authentication tag detected the modification. This tampered vote will be rejected during tallying.'
          : '⚠️ Tampering went undetected — this indicates a cryptographic vulnerability.',
        details: `Vote ID: ${tamperedVote.id} | Integrity check: ${detected ? 'FAILED (attack caught)' : 'PASSED (vulnerability)'}`,
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
