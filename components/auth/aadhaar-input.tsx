// components/auth/aadhaar-input.tsx — Aadhaar ID input with formatting
'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface AadhaarInputProps {
  onSubmit: (aadhaarId: string) => Promise<void>;
  loading?: boolean;
  error?: string;
}

export function AadhaarInput({ onSubmit, loading, error }: AadhaarInputProps) {
  const [value, setValue] = useState('');
  const [localError, setLocalError] = useState('');

  const formatAadhaar = useCallback((raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 12);
    const parts = [];
    for (let i = 0; i < digits.length; i += 4) {
      parts.push(digits.slice(i, i + 4));
    }
    return parts.join('-');
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatAadhaar(e.target.value);
    setValue(formatted);
    setLocalError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}-\d{4}-\d{4}$/.test(value)) {
      setLocalError('Please enter a valid 12-digit Aadhaar number');
      return;
    }
    await onSubmit(value);
  };

  return (
    <Card variant="glass" className="w-full max-w-md mx-auto animate-slideUp">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-2xl">🪪</span>
          Voter Authentication
        </CardTitle>
        <CardDescription>
          Enter your Aadhaar-style ID to begin the voting process
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Aadhaar Number"
            placeholder="XXXX-XXXX-XXXX"
            value={value}
            onChange={handleChange}
            error={localError || error}
            maxLength={14}
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="4" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                <circle cx="6" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M10 6.5h2M10 8h2M10 9.5h1.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
              </svg>
            }
          />

          <Button
            type="submit"
            disabled={loading || value.length < 14}
            className="w-full h-11 gradient-cosmic text-white font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8" strokeLinecap="round"/>
                </svg>
                Verifying...
              </span>
            ) : (
              'Send OTP'
            )}
          </Button>

          <div className="p-3 rounded-lg bg-cosmic/5 border border-cosmic/10">
            <p className="text-xs text-muted-foreground">
              <span className="text-cosmic font-medium">Demo Mode:</span>{' '}
              Try any of the pre-registered IDs. Example:{' '}
              <button
                type="button"
                onClick={() => setValue('1234-5678-9012')}
                className="text-cosmic-light underline underline-offset-2 hover:text-cosmic"
              >
                1234-5678-9012
              </button>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
