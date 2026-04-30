// store/vote.store.ts — Client-side Zustand store for PrivyVote session
import { create } from 'zustand';
import type { UserRole, VoteReceipt, ElectionPhase, VerifiedVotingSession } from '@/types/vote';

export type VotingStep = 'officer-verify' | 'voter-confirm' | 'ballot' | 'confirm' | 'receipt';

interface VoteState {
  // Role
  role: UserRole;
  setRole: (role: UserRole) => void;

  // Auth
  isAuthenticated: boolean;
  sessionId: string;
  voterHash: string;
  voterName: string;
  verifiedSession: VerifiedVotingSession | null;
  setVerifiedSession: (session: VerifiedVotingSession) => void;
  setReadyToVote: () => void;
  clearAuth: () => void;

  // Voting flow
  currentStep: VotingStep;
  setStep: (step: VotingStep) => void;
  selectedCandidateId: string | null;
  selectCandidate: (id: string | null) => void;

  // Receipt
  receipt: VoteReceipt | null;
  setReceipt: (receipt: VoteReceipt) => void;

  // Election
  electionPhase: ElectionPhase;
  setElectionPhase: (phase: ElectionPhase) => void;

  // Reset
  resetSession: () => void;
}

export const useVoteStore = create<VoteState>((set) => ({
  role: 'voter',
  setRole: (role) => set({ role }),

  isAuthenticated: false,
  sessionId: '',
  voterHash: '',
  voterName: '',
  verifiedSession: null,
  setVerifiedSession: (session) =>
    set({
      isAuthenticated: true,
      sessionId: session.id,
      voterHash: session.voterHash,
      voterName: session.voterName,
      verifiedSession: session,
      currentStep: 'voter-confirm',
    }),
  setReadyToVote: () => set({ currentStep: 'ballot' }),
  clearAuth: () =>
    set({
      isAuthenticated: false,
      sessionId: '',
      voterHash: '',
      voterName: '',
      verifiedSession: null,
      currentStep: 'officer-verify',
    }),

  currentStep: 'officer-verify',
  setStep: (step) => set({ currentStep: step }),
  selectedCandidateId: null,
  selectCandidate: (id) => set({ selectedCandidateId: id }),

  receipt: null,
  setReceipt: (receipt) => set({ receipt, currentStep: 'receipt' }),

  electionPhase: 'voting',
  setElectionPhase: (phase) => set({ electionPhase: phase }),

  resetSession: () =>
    set({
      isAuthenticated: false,
      sessionId: '',
      voterHash: '',
      voterName: '',
      verifiedSession: null,
      currentStep: 'officer-verify',
      selectedCandidateId: null,
      receipt: null,
    }),
}));
