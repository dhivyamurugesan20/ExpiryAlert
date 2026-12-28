import React from 'react';

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="divide-y divide-[#EAECF0]">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-5 py-4">
        <div className="h-9 w-9 rounded-lg skeleton-shimmer shrink-0" />
        <div className="flex-1 space-y-2 min-w-0">
          <div className="h-3.5 w-2/5 rounded skeleton-shimmer" />
          <div className="h-2.5 w-1/4 rounded skeleton-shimmer" />
        </div>
        <div className="h-6 w-24 rounded-full skeleton-shimmer hidden sm:block" />
        <div className="h-4 w-20 rounded skeleton-shimmer hidden md:block" />
      </div>
    ))}
  </div>
);
