'use client';

import React from 'react';
import { Search, Users, CreditCard, CheckCircle } from 'lucide-react';

interface BookingStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEPS = [
  { step: 1, label: 'Search & Train', icon: Search },
  { step: 2, label: 'Passengers', icon: Users },
  { step: 3, label: 'Seat Hold & Pay', icon: CreditCard },
  { step: 4, label: 'E-Ticket', icon: CheckCircle },
];

export default function BookingStepper({ currentStep }: BookingStepperProps) {
  return (
    <div className="w-full bg-white border-b border-gray-200 py-4 px-4 sm:px-6 shadow-sm no-print">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          {STEPS.map((s, index) => {
            const isCompleted = currentStep > s.step;
            const isCurrent = currentStep === s.step;
            const Icon = s.icon;

            return (
              <React.Fragment key={s.step}>
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                  <div
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-200 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : isCurrent
                        ? 'bg-[#C8102E] text-white ring-4 ring-rose-100 shadow-md'
                        : 'bg-gray-100 text-gray-500 border border-gray-300'
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <div className="hidden sm:block">
                    <span
                      className={`text-[11px] uppercase tracking-wider font-semibold block ${
                        isCurrent ? 'text-[#C8102E]' : isCompleted ? 'text-emerald-700' : 'text-gray-400'
                      }`}
                    >
                      Step {s.step}
                    </span>
                    <span
                      className={`text-xs font-bold leading-tight ${
                        isCurrent ? 'text-gray-900' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                </div>

                {index < STEPS.length - 1 && (
                  <div
                    className={`flex-1 mx-2 sm:mx-4 h-0.5 rounded transition-colors duration-300 ${
                      currentStep > index + 1 ? 'bg-emerald-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
