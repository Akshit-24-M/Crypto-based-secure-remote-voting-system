// app/api/auth/start/route.ts — OTP generation endpoint
import { NextResponse } from 'next/server';
import { getVoterByAadhaar, setOtp, addAuditLog, getElectionPhase } from '@/lib/data-store';
import { hashVoterIdentity, generateOTP } from '@/lib/crypto';

export async function POST(request: Request) {
  try {
    const { aadhaarId } = (await request.json()) as { aadhaarId: string };

    // Validate format: XXXX-XXXX-XXXX
    const cleanId = aadhaarId?.trim();
    if (!cleanId || !/^\d{4}-\d{4}-\d{4}$/.test(cleanId)) {
      return NextResponse.json(
        { error: 'Invalid Aadhaar format. Expected: XXXX-XXXX-XXXX' },
        { status: 400 }
      );
    }

    // Check election phase
    const phase = getElectionPhase();
    if (phase !== 'voting') {
      addAuditLog('AUTH_REJECTED', `Auth attempt during ${phase} phase`, 'warning', 'auth');
      return NextResponse.json(
        { error: `Voting is not currently open. Current phase: ${phase}` },
        { status: 403 }
      );
    }

    // Check voter registration
    const voter = getVoterByAadhaar(cleanId);
    if (!voter) {
      addAuditLog('AUTH_FAILED', `Unregistered voter attempted auth: ${cleanId.slice(0, 4)}****`, 'warning', 'auth');
      return NextResponse.json(
        { error: 'Voter not found in electoral roll. Please contact your election officer.' },
        { status: 404 }
      );
    }

    // Check if already voted
    if (voter.hasVoted) {
      addAuditLog('DUPLICATE_AUTH', `Already-voted user attempted re-auth: ${voter.id}`, 'critical', 'auth');
      return NextResponse.json(
        { error: 'You have already cast your vote in this election.' },
        { status: 409 }
      );
    }

    // Generate and store OTP
    const otp = generateOTP();
    const hash = hashVoterIdentity(cleanId);
    setOtp(hash, otp);

    addAuditLog(
      'OTP_SENT',
      `OTP generated for voter ${voter.id} (${voter.name})`,
      'info',
      'auth'
    );

    return NextResponse.json({
      success: true,
      message: 'OTP sent to registered mobile number',
      voterName: voter.name,
      voterId: voter.id,
      // For demo purposes, include the OTP hint
      hint: 'Demo OTP: 123456',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
