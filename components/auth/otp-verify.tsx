// components/auth/otp-verify.tsx — OTP verification with auto-advance
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface OtpVerifyProps {
  voterName: string;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => void;
  onBack: () => void;
  loading?: boolean;
  error?: string;
}

export function OtpVerify({ voterName, onVerify, onResend, onBack, loading, error }: OtpVerifyProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [timer, setTimer] = useState(120);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleInput = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits filled
    if (value && index === 5 && newDigits.every((d) => d !== '')) {
      onVerify(newDigits.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newDigits = [...digits];
    for (let i = 0; i < pasted.length; i++) {
      newDigits[i] = pasted[i] ?? '';
    }
    setDigits(newDigits);
    if (pasted.length === 6) {
      onVerify(pasted);
    } else {
      inputRefs.current[pasted.length]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length === 6) onVerify(otp);
  };

  return (
    <Card variant="glass" className="w-full max-w-md mx-auto animate-slideUp">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-2xl">🔐</span>
          Verify OTP
        </CardTitle>
        <CardDescription>
          Enter the 6-digit OTP sent to the mobile number linked with{' '}
          <span className="text-foreground font-medium">{voterName}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* OTP Boxes */}
          <div className="flex justify-center gap-2.5" onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleInput(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`
                  w-12 h-14 text-center text-xl font-bold rounded-xl
                  border-2 bg-input/50 text-foreground
                  transition-all duration-200
                  focus:border-cosmic focus:ring-2 focus:ring-cosmic/20 focus:outline-none
                  ${digit ? 'border-cosmic/50' : 'border-border'}
                  ${error ? 'border-destructive' : ''}
                `}
                aria-label={`OTP digit ${i + 1}`}
              />
            ))}
          </div>

          {error && (
            <p className="text-sm text-destructive text-center animate-slideDown">{error}</p>
          )}

          {/* Timer & Resend */}
          <div className="text-center">
            {timer > 0 ? (
              <p className="text-xs text-muted-foreground">
                Resend OTP in{' '}
                <span className="text-cosmic font-mono font-medium">
                  {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onResend();
                  setTimer(120);
                }}
                className="text-xs text-cosmic hover:text-cosmic-light underline underline-offset-2"
              >
                Resend OTP
              </button>
            )}
          </div>

          <Button
            type="submit"
            disabled={loading || digits.some((d) => !d)}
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
              'Verify Identity'
            )}
          </Button>

          <button
            type="button"
            onClick={onBack}
            className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Aadhaar input
          </button>

          <div className="p-3 rounded-lg bg-cosmic/5 border border-cosmic/10">
            <p className="text-xs text-muted-foreground">
              <span className="text-cosmic font-medium">Demo:</span>{' '}
              The OTP is always{' '}
              <span className="font-mono text-cosmic-light font-bold">123456</span>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
