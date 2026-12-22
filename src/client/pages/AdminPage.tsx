import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { formatAud, type Order, type Product } from '../../shared/types';

const NEXT_STATUS: Partial<Record<Order['status'], Order['status'][]>> = {
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  pending_payment: ['cancelled'],
};

export function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', categorySlug: 'home', description: '', price: '', stock: '' });

  async function refresh() {
    const [page, orderResult] = await Promise.all([
      api.products({ pageSize: 100, sort: 'name' }), api.orders(),
    ]);
    setProducts(page.items); setOrders(orderResult.orders);
  }
  useEffect(() => { refresh().catch((e: Error) => setMessage(e.message)); }, []);

  async function createProduct(e: FormEvent) {
    e.preventDefault();
    try {
      await api.adminCreateProduct({
        name: form.name, categorySlug: form.categorySlug, description: form.description,
        priceCents: Math.round(Number(form.price) * 100), stock: Number(form.stock),
      });
      setMessage(`Created "${form.name}".`);
      setForm({ name: '', categorySlug: 'home', description: '', price: '', stock: '' });
      await refresh();
    } catch (err) { setMessage((err as Error).message); }
  }

  async function setStatus(order: Order, status: Order['status']) {
    try { await api.adminSetOrderStatus(order.id, status); await refresh(); }
    catch (err) { setMessage((err as Error).message); }
  }

  return (
    <main>
      <h1>Admin</h1>
      {message && <p role="status">{message}</p>}
      <section aria-label="Add product">
        <h2>Add product</h2>
        <form className="admin-form" onSubmit={createProduct}>
          <label>Name<input required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Category slug<input required value={form.categorySlug}
            onChange={(e) => setForm({ ...form, categorySlug: e.target.value })} /></label>
          <label>Description<input required value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label>Price (A$)<input required type="number" min="0.01" step="0.01" value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
          <label>Stock<input required type="number" min="0" step="1" value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label>
          <button type="submit" className="primary">Create product</button>
        </form>
      </section>
      <section aria-label="Catalogue">
        <h2>Catalogue ({products.length})</h2>
        <table className="cart-table">
          <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{formatAud(p.priceCents)}</td><td>{p.stock}</td>
                <td><button type="button" onClick={async () => {
                  await api.adminDeleteProduct(p.id); await refresh();
                }}>Deactivate</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section aria-label="Orders">
        <h2>Orders ({orders.length})</h2>
        {orders.map((order) => (
          <article key={order.id} className="order-card">
            <strong>{order.id}</strong> <OrderStatusBadge status={order.status} />{' '}
            {formatAud(order.totalCents)}
            <div>
              {(NEXT_STATUS[order.status] ?? []).map((next) => (
                <button key={next} type="button" onClick={() => setStatus(order, next)}>
                  Mark {next}
                </button>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
