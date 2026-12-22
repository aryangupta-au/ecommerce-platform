import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { formatAud, type Order } from '../../shared/types';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.orders().then((r) => setOrders(r.orders)).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <main><p role="alert" className="error">{error}</p></main>;
  if (!orders) return <main><p role="status">Loading orders…</p></main>;
  return (
    <main>
      <h1>Your orders</h1>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((order) => (
        <article key={order.id} className="order-card">
          <header>
            <strong>{order.id}</strong> <OrderStatusBadge status={order.status} />
            <span className="muted"> {new Date(order.createdAt).toLocaleString('en-AU')}</span>
          </header>
          <ul>
            {order.items.map((item) => (
              <li key={item.productId}>{item.quantity} × {item.name} — {formatAud(item.lineTotalCents)}</li>
            ))}
          </ul>
          <p>Total {formatAud(order.totalCents)} (incl. GST {formatAud(order.gstCents)}) ·
            Deliver to {order.shipping.suburb} {order.shipping.state} {order.shipping.postcode}</p>
          <ol className="status-history">
            {order.statusHistory.map((entry) => (
              <li key={entry.at + entry.status}>{entry.status} — {new Date(entry.at).toLocaleString('en-AU')}</li>
            ))}
          </ol>
        </article>
      ))}
    </main>
  );
}
