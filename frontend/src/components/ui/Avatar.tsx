import React, { useState } from 'react';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

const PALETTE = [
  'bg-[#EEF2FF] text-[#4338CA]',
  'bg-[#ECFEFF] text-[#0E7490]',
  'bg-[#ECFDF3] text-[#15803D]',
  'bg-[#FEF3C7] text-[#B45309]',
  'bg-[#F1F5F9] text-[#334155]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'sm', className = '' }) => {
  const [failed, setFailed] = useState(false);
  const colorClass = PALETTE[name.length % PALETTE.length];

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover ring-1 ring-[#E4E7EC] shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      className={`${SIZE_CLASSES[size]} ${colorClass} inline-flex items-center justify-center rounded-full font-semibold ring-1 ring-inset ring-black/5 shrink-0 ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </span>
  );
};
