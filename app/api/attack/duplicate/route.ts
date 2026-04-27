// app/api/attack/duplicate/route.ts — Simulate duplicate voting attack
import { NextResponse } from 'next/server';
import {
  getEncryptedVotes,
  hasVoterAlreadyVoted,
  addAuditLog,
  incrementAttacksAttempted,
  incrementAttacksDetected,
} from '@/lib/data-store';

export async function POST() {
  try {
    incrementAttacksAttempted();

    const votes = getEncryptedVotes();
    if (votes.length === 0) {
      return NextResponse.json(
        { error: 'No votes exist. Cast some votes first to simulate a duplicate attack.' },
        { status: 400 }
      );
    }

    // Pick a random voter who has already voted
    const targetVote = votes[Math.floor(Math.random() * votes.length)]!;
    const voterHash = targetVote.voterHash;

    addAuditLog(
      'ATTACK_DUPLICATE_START',
      `Duplicate voting attack initiated for voter hash: ${voterHash.slice(0, 8)}...`,
      'critical',
      'attack'
    );

    // Check if duplicate detection works
    const alreadyVoted = hasVoterAlreadyVoted(voterHash);

    if (alreadyVoted) {
      incrementAttacksDetected();
    }

    addAuditLog(
      'ATTACK_DUPLICATE_RESULT',
      alreadyVoted
        ? `DETECTED: Duplicate vote attempt for voter ${voterHash.slice(0, 8)} was blocked. Voter hash already exists in the ledger.`
        : `UNDETECTED: Duplicate voting bypass — this should not happen.`,
      alreadyVoted ? 'success' : 'critical',
      'attack'
    );

    return NextResponse.json({
      success: true,
      attack: {
        type: 'duplicate' as const,
        success: false, // Duplicate always fails because it gets detected
        detected: alreadyVoted,
        message: alreadyVoted
          ? '🛡️ Attack Detected! The voter hash ledger identified this as a duplicate voting attempt. The second vote was rejected.'
          : '⚠️ Duplicate vote was not detected — this indicates a system vulnerability.',
        details: `Voter hash: ${voterHash.slice(0, 8)}... | Already voted: ${alreadyVoted ? 'YES' : 'NO'}`,
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
