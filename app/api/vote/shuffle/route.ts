// app/api/vote/shuffle/route.ts — Mixnet shuffle endpoint (Officer only)
import { NextResponse } from 'next/server';
import {
  getEncryptedVotes,
  setShuffledVotes,
  addAuditLog,
  setElectionPhase,
} from '@/lib/data-store';
import { decryptVote, shuffleArray } from '@/lib/crypto';
import type { ShuffledVote } from '@/types/vote';

export async function POST() {
  try {
    const encryptedVotes = getEncryptedVotes();

    if (encryptedVotes.length === 0) {
      return NextResponse.json(
        { error: 'No votes to shuffle. Wait for voters to cast their votes.' },
        { status: 400 }
      );
    }

    setElectionPhase('shuffling');
    addAuditLog(
      'SHUFFLE_START',
      `Starting mixnet shuffle of ${encryptedVotes.length} encrypted votes`,
      'info',
      'shuffle'
    );

    // Step 1: Shuffle the encrypted votes (mixnet simulation)
    const shuffled = shuffleArray(encryptedVotes);

    // Step 2: Decrypt all shuffled votes
    const decryptedVotes: ShuffledVote[] = [];
    let integrityFailures = 0;

    for (let i = 0; i < shuffled.length; i++) {
      const vote = shuffled[i]!;
      const result = decryptVote(vote.encryptedPayload, vote.iv, vote.tag);

      if (result) {
        decryptedVotes.push({
          id: `shuffled-${i}`,
          candidateId: result.candidateId,
          position: i,
        });
      } else {
        integrityFailures++;
        addAuditLog(
          'INTEGRITY_FAILURE',
          `Vote ${vote.id} failed integrity check during shuffle — possible tampering detected`,
          'critical',
          'shuffle'
        );
      }
    }

    setShuffledVotes(decryptedVotes);

    addAuditLog(
      'SHUFFLE_COMPLETE',
      `Shuffle complete. ${decryptedVotes.length} valid votes, ${integrityFailures} integrity failures.`,
      integrityFailures > 0 ? 'warning' : 'success',
      'shuffle'
    );

    return NextResponse.json({
      success: true,
      totalVotes: encryptedVotes.length,
      validVotes: decryptedVotes.length,
      integrityFailures,
      message:
        integrityFailures > 0
          ? `Shuffle complete with ${integrityFailures} tampered votes detected and excluded.`
          : 'Mixnet shuffle completed successfully. All votes passed integrity checks.',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
