import type { HTMLAttributes } from 'react';

export type AlertVariant = 'error' | 'info' | 'success';
export type AlertSize = 'sm' | 'md';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  size?: AlertSize;
}

const BASE_CLASSES = 'rounded-xl border';

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
  info: 'border-border bg-muted/50 text-muted-foreground',
  success: 'border-border bg-muted/50 text-accent',
};

const SIZE_CLASSES: Record<AlertSize, string> = {
  sm: 'px-3.5 py-2.5 text-xs',
  md: 'px-4 py-3 text-sm',
};

const DEFAULT_ROLES: Record<AlertVariant, 'alert' | 'status'> = {
  error: 'alert',
  info: 'status',
  success: 'status',
};

function buildAlertClasses(
  variant: AlertVariant,
  size: AlertSize,
  className?: string,
): string {
  return [
    BASE_CLASSES,
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function Alert({
  variant = 'error',
  size = 'md',
  role,
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role={role ?? DEFAULT_ROLES[variant]}
      className={buildAlertClasses(variant, size, className)}
      {...props}
    >
      {children}
    </div>
  );
}
