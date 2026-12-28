import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description: string;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  iconTone?: 'indigo' | 'valid' | 'expiring' | 'expired' | 'navy';
  onClick?: () => void;
}

const ICON_TONES = {
  indigo: 'bg-[#EEF2FF] text-[#4F46E5]',
  valid: 'bg-[#ECFDF3] text-[#16A34A]',
  expiring: 'bg-[#FFFBEB] text-[#D97706]',
  expired: 'bg-[#FEF2F2] text-[#EF4444]',
  navy: 'bg-[#F2F4F7] text-[#344054]',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  description,
  trend,
  trendDirection = 'neutral',
  iconTone = 'indigo',
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`surface-card surface-card-hover w-full p-5 text-left ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#667085] truncate">{title}</p>
          <p className="mt-2.5 text-[30px] leading-none font-semibold tracking-[-0.03em] text-[#101828] tabular-nums">
            {value}
          </p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${ICON_TONES[iconTone]}`}>
          <Icon className="h-[19px] w-[19px]" strokeWidth={2} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-[#F2F4F7]">
        <span className="text-xs text-[#667085] truncate">{description}</span>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 tabular-nums ${
              trendDirection === 'up'
                ? 'text-[#15803D]'
                : trendDirection === 'down'
                ? 'text-[#B91C1C]'
                : 'text-[#475467]'
            }`}
          >
            {trendDirection === 'up' && <TrendingUp className="h-3.5 w-3.5" />}
            {trendDirection === 'down' && <TrendingDown className="h-3.5 w-3.5" />}
            {trend}
          </span>
        )}
      </div>
    </Tag>
  );
};
