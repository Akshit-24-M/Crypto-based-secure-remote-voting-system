// app/api/vote/cast/route.ts — Cast an encrypted vote
import { NextResponse } from 'next/server';
import {
  hasVoterAlreadyVoted,
  addEncryptedVote,
  addAuditLog,
  getVoterByHash,
  getElectionPhase,
} from '@/lib/data-store';
import { encryptVote, generateReceiptHash } from '@/lib/crypto';
import { getCandidateById } from '@/lib/candidates';
import type { EncryptedVote } from '@/types/vote';

export async function POST(request: Request) {
  try {
    const { candidateId, voterHash } = (await request.json()) as {
      candidateId: string;
      voterHash: string;
    };

    if (!candidateId || !voterHash) {
      return NextResponse.json(
        { error: 'Candidate ID and voter hash are required' },
        { status: 400 }
      );
    }

    // Check election phase
    const phase = getElectionPhase();
    if (phase !== 'voting') {
      return NextResponse.json(
        { error: `Voting is not currently open. Current phase: ${phase}` },
        { status: 403 }
      );
    }

    // Validate candidate
    const candidate = getCandidateById(candidateId);
    if (!candidate) {
      return NextResponse.json({ error: 'Invalid candidate' }, { status: 400 });
    }

    // Check voter exists and is authenticated
    const voter = getVoterByHash(voterHash);
    if (!voter) {
      addAuditLog('VOTE_REJECTED', `Unknown voter hash attempted to vote`, 'critical', 'vote');
      return NextResponse.json({ error: 'Voter not found' }, { status: 404 });
    }

    if (!voter.otpVerified) {
      addAuditLog('VOTE_REJECTED', `Unauthenticated voter ${voter.id} attempted to vote`, 'critical', 'vote');
      return NextResponse.json({ error: 'Voter not authenticated' }, { status: 401 });
    }

    // Prevent duplicate voting
    if (hasVoterAlreadyVoted(voterHash)) {
      addAuditLog(
        'DUPLICATE_VOTE_ATTEMPT',
        `Voter ${voter.id} attempted to vote again — BLOCKED`,
        'critical',
        'vote'
      );
      return NextResponse.json(
        { error: 'You have already cast your vote.' },
        { status: 409 }
      );
    }

    // Encrypt the vote
    const { encryptedPayload, iv, tag } = encryptVote(candidateId, voterHash);
    const timestamp = new Date().toISOString();

    const encryptedVoteRecord: EncryptedVote = {
      id: `vote-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      encryptedPayload,
      iv,
      tag,
      timestamp,
      voterHash,
    };

    // Store encrypted vote
    addEncryptedVote(encryptedVoteRecord);

    // Generate receipt
    const receiptHash = generateReceiptHash(encryptedPayload, timestamp);

    addAuditLog(
      'VOTE_CAST',
      `Vote encrypted and stored. Receipt: ${receiptHash}`,
      'success',
      'vote'
    );

    return NextResponse.json({
      success: true,
      receipt: {
        receiptHash,
        timestamp,
        encryptedPreview: encryptedPayload.slice(0, 16) + '...',
        message: 'Your vote has been securely encrypted and recorded.',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
