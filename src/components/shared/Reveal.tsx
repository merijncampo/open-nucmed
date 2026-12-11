import React from 'react';
import { useInView, usePrefersReducedMotion } from '../../lib/hooks';
import { cn } from '../../lib/utils';

/** Subtle scroll reveal; instantly visible when reduced motion is requested. */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: React.ElementType;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = usePrefersReducedMotion();

  return (
    <Tag
      ref={ref}
      className={cn(
        // The design's entrance: a long, decelerating rise (0.16, 1, 0.3, 1).
        // 700 ms on purpose — 300 ms reads as a flicker, 1 s as a wait.
        'transition-[opacity,transform] duration-700 ease-rise will-change-[opacity,transform] motion-reduce:transition-none',
        reduced && !inView
          ? 'opacity-100'
          : inView
            ? 'translate-y-0 opacity-100'
            : 'translate-y-6 opacity-0',
        className
      )}
      style={reduced ? undefined : { transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
