// app/vote/page.tsx — Voter flow page
'use client';

import { useState } from 'react';
import { useVoteStore } from '@/store';
import { StepIndicator } from '@/components/ui/step-indicator';
import { AadhaarInput } from '@/components/auth/aadhaar-input';
import { OtpVerify } from '@/components/auth/otp-verify';
import { Ballot } from '@/components/vote/ballot';
import { ConfirmationModal } from '@/components/vote/confirmation-modal';
import { Receipt } from '@/components/vote/receipt';
import type { VoteReceipt } from '@/types/vote';

export default function VotePage() {
  const {
    currentStep,
    setStep,
    selectedCandidateId,
    selectCandidate,
    voterName,
    voterHash,
    aadhaarId,
    setAuthenticated,
    receipt,
    setReceipt,
  } = useVoteStore();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tempVoterName, setTempVoterName] = useState('');
  const [tempAadhaarId, setTempAadhaarId] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // ── Step 1: Aadhaar submission ──
  const handleAadhaarSubmit = async (id: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aadhaarId: id }),
      });
      const data = await res.json() as { success?: boolean; voterName?: string; error?: string };

      if (!res.ok || !data.success) {
        setError(data.error ?? 'Authentication failed');
        return;
      }

      setTempVoterName(data.voterName ?? 'Voter');
      setTempAadhaarId(id);
      setStep('auth-otp');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: OTP verification ──
  const handleOtpVerify = async (otp: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aadhaarId: tempAadhaarId, otp }),
      });
      const data = await res.json() as { success?: boolean; voterHash?: string; voterName?: string; error?: string };

      if (!res.ok || !data.success) {
        setError(data.error ?? 'OTP verification failed');
        return;
      }

      setAuthenticated(data.voterHash ?? '', data.voterName ?? tempVoterName, tempAadhaarId);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3: Cast vote ──
  const handleCastVote = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/vote/cast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ candidateId: selectedCandidateId, voterHash }),
      });
      const data = await res.json() as { success?: boolean; receipt?: VoteReceipt; error?: string };

      if (!res.ok || !data.success) {
        setError(data.error ?? 'Vote casting failed');
        setShowConfirm(false);
        return;
      }

      setShowConfirm(false);
      if (data.receipt) {
        setReceipt(data.receipt);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center px-4 py-8">
      {/* Step indicator */}
      <StepIndicator currentStep={currentStep} className="mb-8" />

      {/* Step content */}
      <div className="w-full max-w-3xl">
        {currentStep === 'auth-aadhaar' && (
          <AadhaarInput
            onSubmit={handleAadhaarSubmit}
            loading={loading}
            error={error}
          />
        )}

        {currentStep === 'auth-otp' && (
          <OtpVerify
            voterName={tempVoterName}
            onVerify={handleOtpVerify}
            onResend={() => handleAadhaarSubmit(tempAadhaarId)}
            onBack={() => {
              setStep('auth-aadhaar');
              setError('');
            }}
            loading={loading}
            error={error}
          />
        )}

        {currentStep === 'ballot' && (
          <>
            <Ballot
              selectedCandidateId={selectedCandidateId}
              onSelect={selectCandidate}
              onConfirm={() => {
                setStep('confirm');
                setShowConfirm(true);
              }}
              voterName={voterName}
            />
            {error && (
              <p className="text-sm text-destructive text-center mt-4 animate-slideDown">{error}</p>
            )}
          </>
        )}

        {currentStep === 'confirm' && selectedCandidateId && (
          <ConfirmationModal
            open={showConfirm}
            onClose={() => {
              setShowConfirm(false);
              setStep('ballot');
            }}
            onConfirm={handleCastVote}
            candidateId={selectedCandidateId}
            loading={loading}
          />
        )}

        {currentStep === 'receipt' && receipt && (
          <Receipt receipt={receipt} />
        )}
      </div>
    </div>
  );
}
