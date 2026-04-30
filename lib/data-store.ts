// lib/data-store.ts - In-memory server-side data store for PrivyVote.
// Prototype only: the electoral roll below is dummy data, not real voter data.
import type {
  Voter,
  ElectoralRollEntry,
  VerifiedVotingSession,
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

const DEMO_ELECTORAL_ROLL: ElectoralRollEntry[] = [
  { voterId: 'ABC0000001', name: 'Aarav Sharma', state: 'Maharashtra', district: 'Mumbai', constituency: 'Mumbai North', eligibleBooth: 'Migrant Booth 01' },
  { voterId: 'ABC0000002', name: 'Priya Patel', state: 'Gujarat', district: 'Ahmedabad', constituency: 'Ahmedabad East', eligibleBooth: 'Migrant Booth 01' },
  { voterId: 'ABC0000003', name: 'Rohan Gupta', state: 'Bihar', district: 'Patna', constituency: 'Patna Sahib', eligibleBooth: 'Migrant Booth 02' },
  { voterId: 'ABC0000004', name: 'Sneha Reddy', state: 'Telangana', district: 'Hyderabad', constituency: 'Secunderabad', eligibleBooth: 'Migrant Booth 02' },
  { voterId: 'DEF0000001', name: 'Vikram Singh', state: 'Punjab', district: 'Ludhiana', constituency: 'Ludhiana', eligibleBooth: 'Migrant Booth 03' },
  { voterId: 'DEF0000002', name: 'Ananya Iyer', state: 'Tamil Nadu', district: 'Chennai', constituency: 'Chennai Central', eligibleBooth: 'Migrant Booth 03' },
  { voterId: 'DEF0000003', name: 'Karan Mehta', state: 'Rajasthan', district: 'Jaipur', constituency: 'Jaipur Rural', eligibleBooth: 'Migrant Booth 04' },
  { voterId: 'GHI0000001', name: 'Divya Nair', state: 'Kerala', district: 'Kochi', constituency: 'Ernakulam', eligibleBooth: 'Migrant Booth 04' },
  { voterId: 'GHI0000002', name: 'Arjun Das', state: 'West Bengal', district: 'Kolkata', constituency: 'Kolkata South', eligibleBooth: 'Migrant Booth 05' },
  { voterId: 'GHI0000003', name: 'Meera Joshi', state: 'Uttar Pradesh', district: 'Lucknow', constituency: 'Lucknow', eligibleBooth: 'Migrant Booth 05' },
];

interface DataStore {
  voters: Map<string, Voter>;
  encryptedVotes: EncryptedVote[];
  shuffledVotes: ShuffledVote[];
  auditLogs: AuditLog[];
  votingSessions: Map<string, VerifiedVotingSession>;
  electionPhase: ElectionPhase;
  attacksDetected: number;
  attacksAttempted: number;
}

function createStore(): DataStore {
  const voters = new Map<string, Voter>();
  seedVoters(voters);

  return {
    voters,
    encryptedVotes: [],
    shuffledVotes: [],
    auditLogs: [],
    votingSessions: new Map(),
    electionPhase: 'voting',
    attacksDetected: 0,
    attacksAttempted: 0,
  };
}

const globalForStore = globalThis as unknown as { __privyvoteStore?: DataStore };
const store: DataStore = globalForStore.__privyvoteStore ?? createStore();
if (!store.votingSessions) {
  store.votingSessions = new Map();
}
seedVoters(store.voters);
globalForStore.__privyvoteStore = store;

let auditCounter = 0;

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function maskVoterId(voterId: string): string {
  return `${voterId.slice(0, 3)}****${voterId.slice(-3)}`;
}

function seedVoters(voters: Map<string, Voter>): void {
  for (const entry of DEMO_ELECTORAL_ROLL) {
    const hash = hashVoterIdentity(entry.voterId);
    const existing = voters.get(hash);
    voters.set(hash, {
      id: hash.slice(0, 8),
      voterIdHash: hash,
      name: entry.name,
      state: entry.state,
      district: entry.district,
      constituency: entry.constituency,
      eligibleBooth: entry.eligibleBooth,
      hasVoted: existing?.hasVoted ?? false,
      registeredAt: existing?.registeredAt ?? new Date().toISOString(),
    });
  }
}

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

export function getVoterByVoterId(voterId: string): Voter | undefined {
  const hash = hashVoterIdentity(voterId);
  return store.voters.get(hash);
}

export function getVoterByHash(hash: string): Voter | undefined {
  return store.voters.get(hash);
}

export function verifyElectoralRoll(input: {
  voterId: string;
  state: string;
  district: string;
  constituency: string;
}): { success: true; session: VerifiedVotingSession } | { success: false; error: string; code: string } {
  const voterId = input.voterId.trim().toUpperCase();
  const state = input.state.trim();
  const district = input.district.trim();
  const constituency = input.constituency.trim();

  if (!/^[A-Z]{3}\d{7}$/.test(voterId) || !state || !district || !constituency) {
    addAuditLog('VERIFICATION_REJECTED', 'Officer submitted incomplete or invalid voter details', 'warning', 'auth');
    return {
      success: false,
      error: 'State, district, constituency, and a valid voter ID are required.',
      code: 'INVALID_DETAILS',
    };
  }

  const entry = DEMO_ELECTORAL_ROLL.find((v) => v.voterId === voterId);
  if (!entry) {
    addAuditLog('FAKE_VOTER_ATTEMPT', `Unknown voter ID rejected: ${maskVoterId(voterId)}`, 'critical', 'auth');
    return {
      success: false,
      error: 'Voter ID was not found in the dummy electoral roll.',
      code: 'FAKE_VOTER_ATTEMPT',
    };
  }

  if (
    normalize(entry.state) !== normalize(state) ||
    normalize(entry.district) !== normalize(district) ||
    normalize(entry.constituency) !== normalize(constituency)
  ) {
    addAuditLog(
      'CONSTITUENCY_MISMATCH',
      `Voter ${maskVoterId(voterId)} submitted mismatched roll details`,
      'critical',
      'auth'
    );
    return {
      success: false,
      error: 'Voter details do not match the dummy electoral roll.',
      code: 'CONSTITUENCY_MISMATCH',
    };
  }

  const voter = getVoterByVoterId(voterId);
  if (!voter) {
    return { success: false, error: 'Voter record is unavailable.', code: 'VOTER_RECORD_MISSING' };
  }

  if (voter.hasVoted) {
    addAuditLog('DUPLICATE_VOTE_ATTEMPT', `Already-voted voter blocked at officer verification: ${voter.id}`, 'critical', 'auth');
    return { success: false, error: 'This voter has already cast a vote.', code: 'DUPLICATE_VOTE_ATTEMPT' };
  }

  const session: VerifiedVotingSession = {
    id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    voterHash: voter.voterIdHash,
    voterName: voter.name,
    maskedVoterId: maskVoterId(voterId),
    state: voter.state,
    district: voter.district,
    constituency: voter.constituency,
    eligibleBooth: voter.eligibleBooth,
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + 10 * 60 * 1000,
    used: false,
  };

  store.votingSessions.set(session.id, session);
  addAuditLog('OFFICER_VERIFICATION_SUCCESS', `Officer verified ${voter.name} (${session.maskedVoterId})`, 'success', 'auth');

  return { success: true, session };
}

export function consumeVotingSession(
  sessionId: string
): { success: true; session: VerifiedVotingSession; voter: Voter } | { success: false; error: string; code: string } {
  const session = store.votingSessions.get(sessionId);
  if (!session) {
    addAuditLog('REPLAY_ATTEMPT', 'Vote submission used an unknown or expired session ID', 'critical', 'vote');
    return { success: false, error: 'Voting session is invalid.', code: 'REPLAY_ATTEMPT' };
  }

  if (Date.now() > session.expiresAt) {
    store.votingSessions.delete(sessionId);
    addAuditLog('REPLAY_ATTEMPT', `Expired voting session reused: ${session.id}`, 'critical', 'vote');
    return { success: false, error: 'Voting session has expired.', code: 'REPLAY_ATTEMPT' };
  }

  if (session.used) {
    addAuditLog('REPLAY_ATTEMPT', `Used voting session replayed: ${session.id}`, 'critical', 'vote');
    return { success: false, error: 'Voting session has already been used.', code: 'REPLAY_ATTEMPT' };
  }

  const voter = store.voters.get(session.voterHash);
  if (!voter) {
    return { success: false, error: 'Voter record is unavailable.', code: 'VOTER_RECORD_MISSING' };
  }

  if (voter.hasVoted) {
    addAuditLog('DUPLICATE_VOTE_ATTEMPT', `Voter ${voter.id} attempted to vote again - BLOCKED`, 'critical', 'vote');
    return { success: false, error: 'This voter has already cast a vote.', code: 'DUPLICATE_VOTE_ATTEMPT' };
  }

  session.used = true;
  store.votingSessions.set(session.id, session);
  return { success: true, session, voter };
}

export function hasVoterAlreadyVoted(voterIdHash: string): boolean {
  const voter = store.voters.get(voterIdHash);
  return voter?.hasVoted ?? false;
}

export function addEncryptedVote(vote: EncryptedVote): void {
  store.encryptedVotes.push(vote);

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
  addAuditLog('PHASE_CHANGE', `Election phase changed to: ${phase}`, 'info', 'system');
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
  store.votingSessions.clear();
  store.electionPhase = 'voting';
  store.attacksDetected = 0;
  store.attacksAttempted = 0;
  auditCounter = 0;

  for (const voter of store.voters.values()) {
    voter.hasVoted = false;
  }

  addAuditLog('ELECTION_RESET', 'Election has been reset by officer', 'warning', 'system');
}

export function getDemoVoters(): ElectoralRollEntry[] {
  return DEMO_ELECTORAL_ROLL;
}

export function getUsedVotingSessionId(): string | null {
  for (const session of store.votingSessions.values()) {
    if (session.used) return session.id;
  }
  return null;
}
