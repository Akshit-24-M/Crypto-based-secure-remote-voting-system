// middleware.ts — Simplified middleware for PrivyVote
// No Supabase auth needed for this prototype
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Simply pass through all requests
  return NextResponse.next({ request });
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
