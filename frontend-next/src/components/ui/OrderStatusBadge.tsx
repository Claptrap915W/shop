'use client';

import { useTranslations } from 'next-intl';
import type { OrderStatus } from '@/types/api';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

const STATUS_CLASSES: Record<OrderStatus, string> = {
  paid: 'border-input bg-muted/50 text-accent',
  pending: 'border-input bg-muted/50 text-muted-foreground',
  failed: 'border-destructive/30 bg-destructive/10 text-destructive',
  cancelled: 'border-border bg-muted/50 text-muted-foreground/70',
};

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const t = useTranslations('Orders.status');
  const resolvedStatus: OrderStatus =
    status in STATUS_CLASSES ? status : 'pending';

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        STATUS_CLASSES[resolvedStatus],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {t(resolvedStatus)}
    </span>
  );
}
