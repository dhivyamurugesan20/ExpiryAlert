import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Clock,
  Ban,
} from 'lucide-react';
import { AccountStatus, DocumentStatus, RenewalStatus } from '../../types';

type BadgeVariant = DocumentStatus | AccountStatus | RenewalStatus | 'onboarding' | 'leave';

const CONFIG: Record<
  BadgeVariant,
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  valid: {
    label: 'Valid',
    classes: 'bg-[#ECFDF3] text-[#15803D] ring-1 ring-inset ring-[#BBF7D0]',
    icon: CheckCircle2,
  },
  expiring: {
    label: 'Expiring Soon',
    classes: 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-inset ring-[#FDE68A]',
    icon: AlertTriangle,
  },
  expired: {
    label: 'Expired',
    classes: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-inset ring-[#FECACA]',
    icon: XCircle,
  },
  renewal: {
    label: 'Renewal In Progress',
    classes: 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-inset ring-[#BFDBFE]',
    icon: RefreshCw,
  },
  active: {
    label: 'Active',
    classes: 'bg-[#ECFDF3] text-[#15803D] ring-1 ring-inset ring-[#BBF7D0]',
    icon: CheckCircle2,
  },
  approved: {
    label: 'Approved',
    classes: 'bg-[#ECFDF3] text-[#15803D] ring-1 ring-inset ring-[#BBF7D0]',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Pending',
    classes: 'bg-[#FFFBEB] text-[#B45309] ring-1 ring-inset ring-[#FDE68A]',
    icon: Clock,
  },
  onboarding: {
    label: 'Onboarding',
    classes: 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-inset ring-[#BFDBFE]',
    icon: Clock,
  },
  leave: {
    label: 'On Leave',
    classes: 'bg-[#F2F4F7] text-[#475467] ring-1 ring-inset ring-[#E4E7EC]',
    icon: Clock,
  },
  suspended: {
    label: 'Suspended',
    classes: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-inset ring-[#FECACA]',
    icon: Ban,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-inset ring-[#FECACA]',
    icon: XCircle,
  },
};

interface StatusBadgeProps {
  status: BadgeVariant;
  compact?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false, className = '' }) => {
  const cfg = CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${cfg.classes} ${className}`}
    >
      <Icon className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
      <span>{status === 'renewal' && compact ? 'Renewal' : cfg.label}</span>
    </span>
  );
};
