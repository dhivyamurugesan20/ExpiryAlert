import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface LogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, inverted = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-150 ${
          inverted
            ? 'bg-white/15 text-white ring-1 ring-white/25'
            : 'bg-gradient-to-br from-[#4F46E5] to-[#3730A3] text-white shadow-sm shadow-indigo-500/25'
        }`}
      >
        <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span
          className={`text-[17px] font-bold tracking-[-0.02em] ${
            inverted ? 'text-white' : 'text-[#101828]'
          }`}
        >
          Expiry<span className={inverted ? 'text-indigo-200' : 'text-[#4F46E5]'}>Alert</span>
        </span>
      )}
    </span>
  );
};
