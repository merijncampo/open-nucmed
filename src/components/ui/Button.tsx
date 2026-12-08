import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

type Variant = 'primary' | 'jade' | 'outline' | 'ghost' | 'quiet';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

const variantClass: Record<Variant, string> = {
  primary: 'btn-primary',
  jade: 'btn-jade',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  quiet: 'btn-quiet',
};

const sizeClass: Record<Size, string> = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

function classes({ variant = 'primary', size = 'md', className, fullWidth }: BaseProps) {
  return cn(variantClass[variant], sizeClass[size], fullWidth && 'w-full', className);
}

const Inner = ({
  iconLeft,
  iconRight,
  children,
}: Pick<BaseProps, 'iconLeft' | 'iconRight' | 'children'>) => {
  // Icon-only usage (no visible text, name from `aria-label`) centres the glyph;
  // normal buttons use `display: contents` so the flex layout of the button applies.
  const iconOnly = !children && Boolean(iconLeft || iconRight);
  return (
    <span className={iconOnly ? 'inline-flex items-center justify-center' : 'contents'}>
      {iconLeft && (
        <span className="shrink-0" aria-hidden="true">
          {iconLeft}
        </span>
      )}
      {children}
      {iconRight && (
        <span
          className={cn(
            'shrink-0 transition-transform duration-300 ease-swift',
            !iconOnly && 'group-hover:translate-x-0.5'
          )}
          aria-hidden="true"
        >
          {iconRight}
        </span>
      )}
    </span>
  );
};

export function Button({
  type = 'button',
  ...props
}: BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { type?: 'button' | 'submit' | 'reset' }) {
  const { className, variant, size, fullWidth, iconLeft, iconRight, children, ...rest } = props;
  return (
    <button
      type={type}
      className={cn('group', classes({ className, variant, size, fullWidth, children }))}
      {...rest}
    >
      <Inner iconLeft={iconLeft} iconRight={iconRight}>
        {children}
      </Inner>
    </button>
  );
}

export function ButtonLink({
  to,
  external,
  onClick,
  ...props
}: BaseProps & {
  to: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}) {
  const { className, variant, size, fullWidth, iconLeft, iconRight, children } = props;
  const cls = cn('group', classes({ className, variant, size, fullWidth, children }));

  if (external) {
    return (
      <a href={to} className={cls} target="_blank" rel="noreferrer noopener" onClick={onClick}>
        <Inner iconLeft={iconLeft} iconRight={iconRight}>
          {children}
        </Inner>
      </a>
    );
  }

  return (
    <Link to={to} className={cls} onClick={onClick}>
      <Inner iconLeft={iconLeft} iconRight={iconRight}>
        {children}
      </Inner>
    </Link>
  );
}
