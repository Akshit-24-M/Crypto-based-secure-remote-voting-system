// app/api/election/status/route.ts — Election status and phase control
import { NextResponse } from 'next/server';
import {
  getElectionStats,
  getElectionPhase,
  setElectionPhase,
  addAuditLog,
  getDemoVoters,
} from '@/lib/data-store';
import type { ElectionPhase } from '@/types/vote';

export async function GET() {
  try {
    const stats = getElectionStats();
    const demoVoters = getDemoVoters();

    return NextResponse.json({
      success: true,
      stats,
      demoVoters: demoVoters.map((v) => ({
        aadhaar: v.aadhaar,
        name: v.name,
        constituency: v.constituency,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { phase } = (await request.json()) as { phase: ElectionPhase };

    const validPhases: ElectionPhase[] = ['registration', 'voting', 'shuffling', 'tallying', 'complete'];
    if (!validPhases.includes(phase)) {
      return NextResponse.json(
        { error: `Invalid phase. Valid: ${validPhases.join(', ')}` },
        { status: 400 }
      );
    }

    const currentPhase = getElectionPhase();
    setElectionPhase(phase);

    addAuditLog(
      'PHASE_CHANGE',
      `Election phase changed: ${currentPhase} → ${phase}`,
      'warning',
      'system'
    );

    return NextResponse.json({
      success: true,
      previousPhase: currentPhase,
      currentPhase: phase,
      message: `Election phase updated to: ${phase}`,
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
