// app/api/audit/logs/route.ts — Audit log retrieval
import { NextResponse } from 'next/server';
import { getAuditLogs } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source') ?? undefined;

    const logs = getAuditLogs(source);

    return NextResponse.json({
      success: true,
      logs: logs.reverse(), // newest first
      total: logs.length,
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
