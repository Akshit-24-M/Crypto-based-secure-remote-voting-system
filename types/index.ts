// types/index.ts — Global TypeScript type definitions
// Add shared types here. Feature-specific types live next to their feature.

export type ApiResponse<T> = {
  data: T | null;
  error: string | null;
};

// Supabase auth user (extend as needed)
export type AuthUser = {
  id: string;
  email: string;
  createdAt: string;
};
