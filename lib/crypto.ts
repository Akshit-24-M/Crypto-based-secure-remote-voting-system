// lib/crypto.ts — Cryptographic utilities for PrivyVote
// Uses Node.js built-in crypto (server-side only)
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
// In production this would come from a secure key management system
const ENCRYPTION_KEY = crypto.scryptSync(
  process.env.VOTE_ENCRYPTION_SECRET || 'privyvote-demo-secret-key-2026',
  'privyvote-salt',
  32
);

/**
 * Encrypt a vote payload using AES-256-GCM
 */
export function encryptVote(candidateId: string, voterHash: string): {
  encryptedPayload: string;
  iv: string;
  tag: string;
} {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

  const payload = JSON.stringify({
    candidateId,
    voterHash,
    timestamp: Date.now(),
    nonce: crypto.randomBytes(8).toString('hex'),
  });

  let encrypted = cipher.update(payload, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const tag = cipher.getAuthTag();

  return {
    encryptedPayload: encrypted,
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
  };
}

/**
 * Decrypt a vote payload — used only during tallying after shuffle
 */
export function decryptVote(
  encryptedPayload: string,
  iv: string,
  tag: string
): { candidateId: string; voterHash: string } | null {
  try {
    const decipher = crypto.createDecipheriv(
      ALGORITHM,
      ENCRYPTION_KEY,
      Buffer.from(iv, 'base64')
    );
    decipher.setAuthTag(Buffer.from(tag, 'base64'));

    let decrypted = decipher.update(encryptedPayload, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    const parsed = JSON.parse(decrypted) as {
      candidateId: string;
      voterHash: string;
    };
    return { candidateId: parsed.candidateId, voterHash: parsed.voterHash };
  } catch {
    // Integrity check failed — vote has been tampered with
    return null;
  }
}

/**
 * Hash voter identity (Aadhaar-style ID) using SHA-256
 * This creates an irreversible anonymous identifier
 */
export function hashVoterIdentity(aadhaarId: string): string {
  return crypto
    .createHash('sha256')
    .update(aadhaarId + 'privyvote-voter-salt')
    .digest('hex');
}

/**
 * Fisher-Yates shuffle — simulates a cryptographic mixnet
 * Breaks the link between voter order and vote order
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled;
}

/**
 * Generate a vote receipt hash
 */
export function generateReceiptHash(
  encryptedPayload: string,
  timestamp: string
): string {
  return crypto
    .createHash('sha256')
    .update(encryptedPayload + timestamp)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
}

/**
 * Generate a mock OTP (6-digit)
 * For demo: always returns '123456' to make testing easy
 */
export function generateOTP(): string {
  return '123456';
}

/**
 * Verify vote integrity — checks if the encrypted payload hasn't been tampered with
 */
export function verifyVoteIntegrity(
  encryptedPayload: string,
  iv: string,
  tag: string
): boolean {
  return decryptVote(encryptedPayload, iv, tag) !== null;
}
