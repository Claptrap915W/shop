import type { OrderStatus } from '@/types/api';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

const STATUS_META: Record<OrderStatus, { label: string; classes: string }> = {
  paid: {
    label: '已付款',
    classes: 'border-input bg-muted/50 text-accent',
  },
  pending: {
    label: '待付款',
    classes: 'border-input bg-muted/50 text-muted-foreground',
  },
  failed: {
    label: '付款失敗',
    classes: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
  cancelled: {
    label: '已取消',
    classes: 'border-border bg-muted/50 text-muted-foreground/70',
  },
};

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const meta = STATUS_META[status] ?? STATUS_META.pending;

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        meta.classes,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {meta.label}
    </span>
  );
}
