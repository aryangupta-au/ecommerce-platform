import { ORDER_STATUS_LABELS, type OrderStatus } from '../../shared/types';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`badge badge-${status}`}>{ORDER_STATUS_LABELS[status]}</span>;
}
