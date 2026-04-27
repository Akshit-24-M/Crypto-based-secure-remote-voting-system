// store/vote.store.ts — Client-side Zustand store for PrivyVote session
import { create } from 'zustand';
import type { UserRole, VoteReceipt, ElectionPhase } from '@/types/vote';

export type VotingStep = 'auth-aadhaar' | 'auth-otp' | 'ballot' | 'confirm' | 'receipt';

interface VoteState {
  // Role
  role: UserRole;
  setRole: (role: UserRole) => void;

  // Auth
  isAuthenticated: boolean;
  voterHash: string;
  voterName: string;
  aadhaarId: string;
  setAuthenticated: (hash: string, name: string, aadhaarId: string) => void;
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
  voterHash: '',
  voterName: '',
  aadhaarId: '',
  setAuthenticated: (hash, name, aadhaarId) =>
    set({
      isAuthenticated: true,
      voterHash: hash,
      voterName: name,
      aadhaarId,
      currentStep: 'ballot',
    }),
  clearAuth: () =>
    set({
      isAuthenticated: false,
      voterHash: '',
      voterName: '',
      aadhaarId: '',
      currentStep: 'auth-aadhaar',
    }),

  currentStep: 'auth-aadhaar',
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
      voterHash: '',
      voterName: '',
      aadhaarId: '',
      currentStep: 'auth-aadhaar',
      selectedCandidateId: null,
      receipt: null,
    }),
}));
