// app/api/vote/tally/route.ts — Compute and retrieve tally
import { NextResponse } from 'next/server';
import {
  computeTally,
  getShuffledVotes,
  addAuditLog,
  setElectionPhase,
  getElectionPhase,
} from '@/lib/data-store';

export async function GET() {
  try {
    const shuffledVotes = getShuffledVotes();
    if (shuffledVotes.length === 0) {
      return NextResponse.json({
        success: true,
        tally: [],
        totalVotes: 0,
        message: 'No shuffled votes available. Run shuffle first.',
      });
    }

    const tally = computeTally();
    return NextResponse.json({
      success: true,
      tally,
      totalVotes: shuffledVotes.length,
      phase: getElectionPhase(),
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST() {
  try {
    const shuffledVotes = getShuffledVotes();

    if (shuffledVotes.length === 0) {
      return NextResponse.json(
        { error: 'Cannot tally — no shuffled votes. Run shuffle first.' },
        { status: 400 }
      );
    }

    setElectionPhase('tallying');
    addAuditLog('TALLY_START', `Computing tally for ${shuffledVotes.length} votes`, 'info', 'tally');

    const tally = computeTally();

    // Find winner
    const sorted = [...tally].sort((a, b) => b.count - a.count);
    const winner = sorted[0];

    setElectionPhase('complete');
    addAuditLog(
      'TALLY_COMPLETE',
      `Election complete. Winner: ${winner?.name} (${winner?.party}) with ${winner?.count} votes (${winner?.percentage}%)`,
      'success',
      'tally'
    );

    return NextResponse.json({
      success: true,
      tally,
      totalVotes: shuffledVotes.length,
      winner: winner ? { name: winner.name, party: winner.party, count: winner.count, percentage: winner.percentage } : null,
      message: 'Tally computed successfully. Election complete.',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
