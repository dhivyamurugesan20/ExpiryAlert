import React from 'react';
import {
  Shield,
  BadgeCheck,
  Umbrella,
  FileCheck2,
  FileText,
  Car,
  Folder,
  Briefcase,
  Award,
  KeyRound,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  Shield,
  BadgeCheck,
  Umbrella,
  FileCheck2,
  FileText,
  Car,
  Folder,
  Briefcase,
  Award,
  KeyRound,
};

interface CategoryIconProps {
  name?: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name = 'FileText', color = '#4F46E5', size = 'md' }) => {
  const Icon = ICON_MAP[name] || FileText;
  const dims = size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-lg';
  const iconDims = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-5 w-5' : 'h-[18px] w-[18px]';
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${dims}`}
      style={{ backgroundColor: `${color}14`, color }}
    >
      <Icon className={iconDims} />
    </span>
  );
};
