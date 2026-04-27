// app/api/auth/verify/route.ts — OTP verification endpoint
import { NextResponse } from 'next/server';
import { verifyOtp, addAuditLog, getVoterByAadhaar } from '@/lib/data-store';
import { hashVoterIdentity } from '@/lib/crypto';

export async function POST(request: Request) {
  try {
    const { aadhaarId, otp } = (await request.json()) as {
      aadhaarId: string;
      otp: string;
    };

    if (!aadhaarId || !otp) {
      return NextResponse.json(
        { error: 'Aadhaar ID and OTP are required' },
        { status: 400 }
      );
    }

    const hash = hashVoterIdentity(aadhaarId.trim());
    const isValid = verifyOtp(hash, otp);

    if (!isValid) {
      addAuditLog(
        'OTP_FAILED',
        `Invalid OTP attempt for voter hash: ${hash.slice(0, 8)}`,
        'warning',
        'auth'
      );
      return NextResponse.json(
        { error: 'Invalid or expired OTP. Please try again.' },
        { status: 401 }
      );
    }

    const voter = getVoterByAadhaar(aadhaarId.trim());

    addAuditLog(
      'AUTH_SUCCESS',
      `Voter ${voter?.id ?? hash.slice(0, 8)} authenticated successfully`,
      'success',
      'auth'
    );

    return NextResponse.json({
      success: true,
      message: 'Identity verified successfully',
      voterHash: hash,
      voterName: voter?.name ?? 'Unknown',
      constituency: voter?.constituency ?? 'Unknown',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
