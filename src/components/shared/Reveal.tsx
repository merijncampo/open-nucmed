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
        'transition-[opacity,transform] duration-700 ease-swift will-change-[opacity,transform]',
        reduced && !inView
          ? 'opacity-100'
          : inView
            ? 'translate-y-0 opacity-100'
            : 'translate-y-4 opacity-0',
        className
      )}
      style={reduced ? undefined : { transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
