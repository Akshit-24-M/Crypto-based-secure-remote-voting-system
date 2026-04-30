// types/vote.ts — PrivyVote domain types

export type UserRole = 'voter' | 'officer' | 'auditor';

export type ElectionPhase = 'registration' | 'voting' | 'shuffling' | 'tallying' | 'complete';

export interface Voter {
  id: string;
  voterIdHash: string;
  name: string;
  state: string;
  district: string;
  constituency: string;
  eligibleBooth: string;
  hasVoted: boolean;
  registeredAt: string;
}

export interface ElectoralRollEntry {
  voterId: string;
  name: string;
  state: string;
  district: string;
  constituency: string;
  eligibleBooth: string;
}

export interface VerifiedVotingSession {
  id: string;
  voterHash: string;
  voterName: string;
  maskedVoterId: string;
  state: string;
  district: string;
  constituency: string;
  eligibleBooth: string;
  createdAt: string;
  expiresAt: number;
  used: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  symbol: string; // emoji
  color: string;  // tailwind color class
}

export interface EncryptedVote {
  id: string;
  encryptedPayload: string; // base64 encoded
  iv: string;               // initialization vector (base64)
  tag: string;              // auth tag for integrity (base64)
  timestamp: string;
  voterHash: string;        // SHA-256 of voter identity
}

export interface ShuffledVote {
  id: string;
  candidateId: string;
  position: number; // position after shuffle
}

export interface TallyResult {
  candidateId: string;
  name: string;
  party: string;
  symbol: string;
  count: number;
  percentage: number;
}

export type AuditSeverity = 'info' | 'warning' | 'critical' | 'success';

export interface AuditLog {
  id: string;
  action: string;
  timestamp: string;
  details: string;
  severity: AuditSeverity;
  source: string; // 'auth' | 'vote' | 'shuffle' | 'tally' | 'attack' | 'system'
}

export type AttackType = 'tamper' | 'duplicate' | 'fake' | 'replay';

export interface AttackResult {
  type: AttackType;
  success: boolean;
  detected: boolean;
  message: string;
  details: string;
  timestamp: string;
}

export interface VoteReceipt {
  receiptHash: string;
  timestamp: string;
  encryptedPreview: string; // first 16 chars of encrypted payload
  message: string;
}

export interface ElectionStats {
  totalVoters: number;
  votesCast: number;
  turnoutPercentage: number;
  phase: ElectionPhase;
  attacksDetected: number;
  attacksAttempted: number;
}
