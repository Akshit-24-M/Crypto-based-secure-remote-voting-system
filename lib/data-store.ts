// lib/data-store.ts — In-memory server-side data store for PrivyVote
// This singleton persists across requests during a single server session
import type {
  Voter,
  EncryptedVote,
  ShuffledVote,
  AuditLog,
  ElectionPhase,
  AuditSeverity,
  ElectionStats,
  TallyResult,
} from '@/types/vote';
import { CANDIDATES } from './candidates';
import { hashVoterIdentity } from './crypto';

// ── Demo voters ──────────────────────────────────────────────────────────────
const DEMO_VOTERS: Array<{ aadhaar: string; name: string; constituency: string }> = [
  { aadhaar: '1234-5678-9012', name: 'Aarav Sharma', constituency: 'District A' },
  { aadhaar: '2345-6789-0123', name: 'Priya Patel', constituency: 'District A' },
  { aadhaar: '3456-7890-1234', name: 'Rohan Gupta', constituency: 'District B' },
  { aadhaar: '4567-8901-2345', name: 'Sneha Reddy', constituency: 'District B' },
  { aadhaar: '5678-9012-3456', name: 'Vikram Singh', constituency: 'District C' },
  { aadhaar: '6789-0123-4567', name: 'Ananya Iyer', constituency: 'District C' },
  { aadhaar: '7890-1234-5678', name: 'Karan Mehta', constituency: 'District D' },
  { aadhaar: '8901-2345-6789', name: 'Divya Nair', constituency: 'District D' },
  { aadhaar: '9012-3456-7890', name: 'Arjun Das', constituency: 'District E' },
  { aadhaar: '0123-4567-8901', name: 'Meera Joshi', constituency: 'District E' },
];

// ── Store shape ──────────────────────────────────────────────────────────────
interface DataStore {
  voters: Map<string, Voter>;              // keyed by aadhaarHash
  encryptedVotes: EncryptedVote[];
  shuffledVotes: ShuffledVote[];
  auditLogs: AuditLog[];
  otpStore: Map<string, { otp: string; expires: number }>;  // keyed by aadhaarHash
  electionPhase: ElectionPhase;
  attacksDetected: number;
  attacksAttempted: number;
}

// ── Singleton ────────────────────────────────────────────────────────────────
function createStore(): DataStore {
  const voters = new Map<string, Voter>();

  // Pre-seed demo voters
  for (const dv of DEMO_VOTERS) {
    const hash = hashVoterIdentity(dv.aadhaar);
    voters.set(hash, {
      id: hash.slice(0, 8),
      aadhaarHash: hash,
      name: dv.name,
      constituency: dv.constituency,
      hasVoted: false,
      otpVerified: false,
      registeredAt: new Date().toISOString(),
    });
  }

  return {
    voters,
    encryptedVotes: [],
    shuffledVotes: [],
    auditLogs: [],
    otpStore: new Map(),
    electionPhase: 'voting',
    attacksDetected: 0,
    attacksAttempted: 0,
  };
}

// Use globalThis to persist across hot-reloads in dev
const globalForStore = globalThis as unknown as { __privyvoteStore?: DataStore };
const store: DataStore = globalForStore.__privyvoteStore ?? createStore();
globalForStore.__privyvoteStore = store;

// ── Public API ───────────────────────────────────────────────────────────────

let auditCounter = 0;

export function addAuditLog(
  action: string,
  details: string,
  severity: AuditSeverity = 'info',
  source: string = 'system'
): AuditLog {
  const log: AuditLog = {
    id: `audit-${++auditCounter}-${Date.now()}`,
    action,
    timestamp: new Date().toISOString(),
    details,
    severity,
    source,
  };
  store.auditLogs.push(log);
  return log;
}

export function getVoterByAadhaar(aadhaarId: string): Voter | undefined {
  const hash = hashVoterIdentity(aadhaarId);
  return store.voters.get(hash);
}

export function getVoterByHash(hash: string): Voter | undefined {
  return store.voters.get(hash);
}

export function setOtp(aadhaarHash: string, otp: string): void {
  store.otpStore.set(aadhaarHash, {
    otp,
    expires: Date.now() + 5 * 60 * 1000, // 5 min expiry
  });
}

export function verifyOtp(aadhaarHash: string, otp: string): boolean {
  const entry = store.otpStore.get(aadhaarHash);
  if (!entry) return false;
  if (Date.now() > entry.expires) {
    store.otpStore.delete(aadhaarHash);
    return false;
  }
  if (entry.otp !== otp) return false;
  store.otpStore.delete(aadhaarHash);

  // Mark voter as OTP verified
  const voter = store.voters.get(aadhaarHash);
  if (voter) voter.otpVerified = true;

  return true;
}

export function hasVoterAlreadyVoted(aadhaarHash: string): boolean {
  const voter = store.voters.get(aadhaarHash);
  return voter?.hasVoted ?? false;
}

export function addEncryptedVote(vote: EncryptedVote): void {
  store.encryptedVotes.push(vote);

  // Mark voter as having voted
  const voter = store.voters.get(vote.voterHash);
  if (voter) voter.hasVoted = true;
}

export function getEncryptedVotes(): EncryptedVote[] {
  return [...store.encryptedVotes];
}

export function setShuffledVotes(votes: ShuffledVote[]): void {
  store.shuffledVotes = votes;
}

export function getShuffledVotes(): ShuffledVote[] {
  return [...store.shuffledVotes];
}

export function computeTally(): TallyResult[] {
  const counts = new Map<string, number>();
  for (const c of CANDIDATES) {
    counts.set(c.id, 0);
  }

  for (const sv of store.shuffledVotes) {
    counts.set(sv.candidateId, (counts.get(sv.candidateId) ?? 0) + 1);
  }

  const totalVotes = store.shuffledVotes.length;

  return CANDIDATES.map((c) => ({
    candidateId: c.id,
    name: c.name,
    party: c.party,
    symbol: c.symbol,
    count: counts.get(c.id) ?? 0,
    percentage: totalVotes > 0 ? Math.round(((counts.get(c.id) ?? 0) / totalVotes) * 1000) / 10 : 0,
  }));
}

export function getAuditLogs(source?: string): AuditLog[] {
  if (source) {
    return store.auditLogs.filter((l) => l.source === source);
  }
  return [...store.auditLogs];
}

export function getElectionStats(): ElectionStats {
  const totalVoters = store.voters.size;
  const votesCast = store.encryptedVotes.length;
  return {
    totalVoters,
    votesCast,
    turnoutPercentage: totalVoters > 0 ? Math.round((votesCast / totalVoters) * 1000) / 10 : 0,
    phase: store.electionPhase,
    attacksDetected: store.attacksDetected,
    attacksAttempted: store.attacksAttempted,
  };
}

export function getElectionPhase(): ElectionPhase {
  return store.electionPhase;
}

export function setElectionPhase(phase: ElectionPhase): void {
  store.electionPhase = phase;
  addAuditLog(
    'PHASE_CHANGE',
    `Election phase changed to: ${phase}`,
    'info',
    'system'
  );
}

export function incrementAttacksAttempted(): void {
  store.attacksAttempted++;
}

export function incrementAttacksDetected(): void {
  store.attacksDetected++;
}

export function tamperWithVote(voteIndex: number): EncryptedVote | null {
  if (voteIndex < 0 || voteIndex >= store.encryptedVotes.length) return null;
  const vote = store.encryptedVotes[voteIndex];
  if (!vote) return null;

  // Corrupt the encrypted payload by flipping bits
  const corruptedPayload = vote.encryptedPayload
    .split('')
    .map((c, i) => (i % 7 === 0 ? String.fromCharCode(c.charCodeAt(0) ^ 0xff) : c))
    .join('');

  vote.encryptedPayload = corruptedPayload;
  return vote;
}

export function resetElection(): void {
  store.encryptedVotes = [];
  store.shuffledVotes = [];
  store.auditLogs = [];
  store.otpStore.clear();
  store.electionPhase = 'voting';
  store.attacksDetected = 0;
  store.attacksAttempted = 0;
  auditCounter = 0;

  // Reset all voters
  for (const voter of store.voters.values()) {
    voter.hasVoted = false;
    voter.otpVerified = false;
  }

  addAuditLog('ELECTION_RESET', 'Election has been reset by officer', 'warning', 'system');
}

export function getDemoVoters(): typeof DEMO_VOTERS {
  return DEMO_VOTERS;
}
