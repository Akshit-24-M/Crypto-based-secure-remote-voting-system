// components/ui/step-indicator.tsx — Visual stepper for voter flow
'use client';

import { cn } from '@/lib/utils';
import type { VotingStep } from '@/store/vote.store';

const STEPS: { id: VotingStep; label: string; icon: string }[] = [
  { id: 'auth-aadhaar', label: 'Identity', icon: '🪪' },
  { id: 'auth-otp', label: 'Verify', icon: '🔐' },
  { id: 'ballot', label: 'Vote', icon: '🗳️' },
  { id: 'confirm', label: 'Confirm', icon: '✅' },
  { id: 'receipt', label: 'Receipt', icon: '🧾' },
];

interface StepIndicatorProps {
  currentStep: VotingStep;
  className?: string;
}

export function StepIndicator({ currentStep, className }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className={cn('flex items-center justify-center gap-1', className)}>
      {STEPS.map((step, i) => {
        const isActive = i === currentIndex;
        const isCompleted = i < currentIndex;

        return (
          <div key={step.id} className="flex items-center">
            {/* Step circle */}
            <div
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-500',
                isActive && 'glass glow-cosmic-sm',
                isCompleted && 'opacity-60',
                !isActive && !isCompleted && 'opacity-30'
              )}
            >
              <span className="text-base">{step.icon}</span>
              <span
                className={cn(
                  'text-xs font-medium hidden sm:inline',
                  isActive && 'gradient-cosmic-text',
                  isCompleted && 'text-success',
                  !isActive && !isCompleted && 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </div>
            {/* Connector */}
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'w-6 h-0.5 mx-1 rounded-full transition-all duration-500',
                  isCompleted ? 'bg-cosmic' : 'bg-border'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
