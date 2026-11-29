import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => (
  <div
    aria-hidden="true"
    className={cn(
      'rounded-lg bg-slate-200/80 dark:bg-slate-800/70 skeleton-shimmer',
      className
    )}
  />
);
