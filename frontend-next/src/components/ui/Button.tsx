import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentPropsWithoutRef } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export interface ButtonLinkProps
  extends ComponentPropsWithoutRef<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-full transition-colors [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/85',
  secondary: 'border border-input bg-surface text-foreground hover:bg-muted',
};

const DISABLED_CLASSES =
  'cursor-not-allowed border border-border bg-muted/50 text-muted-foreground/70';

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs font-medium',
  md: 'px-5 py-2.5 text-sm font-medium',
  lg: 'px-6 py-3 text-sm font-semibold',
};

function buildButtonClasses(
  variant: ButtonVariant,
  size: ButtonSize,
  disabled: boolean,
  className?: string,
): string {
  const stateClasses = disabled ? DISABLED_CLASSES : VARIANT_CLASSES[variant];
  return cn(BASE_CLASSES, SIZE_CLASSES[size], stateClasses, className);
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={buildButtonClasses(variant, size, disabled, className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buildButtonClasses(variant, size, false, className)}
      {...props}
    >
      {children}
    </Link>
  );
}
