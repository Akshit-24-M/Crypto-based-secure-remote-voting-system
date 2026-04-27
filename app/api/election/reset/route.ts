// app/api/election/reset/route.ts — Reset the entire election (Officer only)
import { NextResponse } from 'next/server';
import { resetElection, addAuditLog } from '@/lib/data-store';

export async function POST() {
  try {
    addAuditLog('ELECTION_RESET_REQUEST', 'Officer requested election reset', 'warning', 'system');
    resetElection();

    return NextResponse.json({
      success: true,
      message: 'Election has been reset. All votes, logs, and auth states cleared.',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
