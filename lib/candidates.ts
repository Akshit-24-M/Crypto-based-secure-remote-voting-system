// lib/candidates.ts — Static candidate list for PrivyVote
import type { Candidate } from '@/types/vote';

export const CANDIDATES: Candidate[] = [
  {
    id: 'candidate-a',
    name: 'Candidate A',
    party: 'Progressive Alliance',
    symbol: '🌻',
    color: 'from-amber-500 to-yellow-400',
  },
  {
    id: 'candidate-b',
    name: 'Candidate B',
    party: 'National Democratic Front',
    symbol: '🐘',
    color: 'from-blue-500 to-cyan-400',
  },
  {
    id: 'candidate-c',
    name: 'Candidate C',
    party: 'People\'s United Party',
    symbol: '🔔',
    color: 'from-emerald-500 to-green-400',
  },
  {
    id: 'candidate-d',
    name: 'Candidate D',
    party: 'Liberty Movement',
    symbol: '⭐',
    color: 'from-purple-500 to-violet-400',
  },
  {
    id: 'candidate-e',
    name: 'Candidate E',
    party: 'Social Reform Party',
    symbol: '🌊',
    color: 'from-rose-500 to-pink-400',
  },
  {
    id: 'nota',
    name: 'NOTA',
    party: 'None of the Above',
    symbol: '✖️',
    color: 'from-zinc-500 to-zinc-400',
  },
];

export function getCandidateById(id: string): Candidate | undefined {
  return CANDIDATES.find((c) => c.id === id);
}
