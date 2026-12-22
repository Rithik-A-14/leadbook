import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * Only returns true after `isLoading` has stayed true for `delayMs` (~300ms),
 * preventing skeleton flicker on fast responses.
 */
export function useDelayedLoading(isLoading, delayMs = 300) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setShow(false);
      return undefined;
    }
    const timer = setTimeout(() => setShow(true), delayMs);
    return () => clearTimeout(timer);
  }, [isLoading, delayMs]);

  return show;
}

export function SkeletonBlock({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-lg bg-surface-subtle border border-border/50 animate-pulse motion-reduce:animate-none',
        className
      )}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="w-full pb-12 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-44" />
          <SkeletonBlock className="h-4 w-72" />
        </div>
        <div className="flex gap-3">
          <SkeletonBlock className="h-10 w-48 rounded-full" />
          <SkeletonBlock className="h-11 w-36" />
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="flex flex-col gap-4">
          <SkeletonBlock className="h-44 rounded-2xl" />
          <div className="grid grid-cols-2 gap-4">
            <SkeletonBlock className="h-24 rounded-xl" />
            <SkeletonBlock className="h-24 rounded-xl" />
          </div>
          <SkeletonBlock className="h-48 rounded-xl" />
        </div>
        <div className="flex flex-col gap-4">
          <SkeletonBlock className="h-56 rounded-xl" />
          <SkeletonBlock className="h-56 rounded-xl" />
        </div>
        <div className="flex flex-col gap-4">
          <SkeletonBlock className="h-56 rounded-xl" />
          <SkeletonBlock className="h-56 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function LeadsSkeleton() {
  return (
    <div role="status" aria-label="Loading leads" className="w-full pb-12 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <SkeletonBlock className="h-12 rounded-xl" />
      <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <SkeletonBlock key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}

export function PipelineSkeleton() {
  return (
    <div role="status" aria-label="Loading pipeline" className="w-full pb-10 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
        {[0, 1, 2, 3, 4].map((i) => (
          <SkeletonBlock key={i} className="h-[420px] rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function TasksSkeleton() {
  return (
    <div role="status" aria-label="Loading follow-ups" className="w-full pb-10 space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <SkeletonBlock className="h-20 rounded-xl" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function NotesSkeleton() {
  return (
    <div role="status" aria-label="Loading notes" className="w-full pb-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-28" />
          <SkeletonBlock className="h-4 w-52" />
        </div>
        <SkeletonBlock className="h-11 w-28" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonBlock key={i} className="h-9 w-20 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <SkeletonBlock key={i} className="h-40 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
