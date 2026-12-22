import { useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
import { AdminPage } from './pages/AdminPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductPage } from './pages/ProductPage';

type Route =
  | { name: 'home' } | { name: 'product'; slug: string } | { name: 'cart' }
  | { name: 'checkout' } | { name: 'orders' } | { name: 'login' } | { name: 'admin' };

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [notice, setNotice] = useState<string | null>(null);
  const auth = useAuth();
  const cartState = useCart();

  async function addToCart(productId: string, quantity = 1) {
    if (!auth.user) { setRoute({ name: 'login' }); setNotice('Sign in to add items to your cart.'); return; }
    try {
      await cartState.add(productId, quantity);
      setNotice('Added to cart.');
    } catch (e) { setNotice((e as Error).message); }
  }

  const navigate = (name: string) => setRoute({ name } as Route);

  return (
    <div className="app">
      <Header user={auth.user} cartCount={cartState.cart?.itemCount ?? 0}
        route={route.name} onNavigate={navigate}
        onLogout={async () => { await auth.logout(); await cartState.refresh(); navigate('home'); }} />
      {notice && <p className="notice" role="status">{notice}
        <button type="button" className="text-button" onClick={() => setNotice(null)}>Dismiss</button></p>}
      {route.name === 'home' && (
        <HomePage onAdd={(id) => void addToCart(id)}
          onOpen={(slug) => setRoute({ name: 'product', slug })} />
      )}
      {route.name === 'product' && (
        <ProductPage slug={route.slug} onAdd={(id, qty) => void addToCart(id, qty)}
          onBack={() => navigate('home')} />
      )}
      {route.name === 'cart' && (
        <CartPage cart={cartState.cart} signedIn={Boolean(auth.user)}
          onSetQuantity={(id, qty) => void cartState.setQuantity(id, qty)}
          onRemove={(id) => void cartState.remove(id)}
          onCheckout={() => navigate('checkout')} onSignIn={() => navigate('login')} />
      )}
      {route.name === 'checkout' && (
        <CheckoutPage cart={cartState.cart}
          onComplete={async () => { await cartState.refresh(); setNotice('Order paid (mock). Thank you.'); navigate('orders'); }} />
      )}
      {route.name === 'orders' && <OrdersPage />}
      {route.name === 'login' && (
        <LoginPage onLogin={auth.login} onRegister={auth.register}
          onDone={async () => { await cartState.refresh(); navigate('home'); }} />
      )}
      {route.name === 'admin' && (auth.isAdmin ? <AdminPage /> : <main><p>Admin access required.</p></main>)}
      <Footer />
    </div>
  );
}
