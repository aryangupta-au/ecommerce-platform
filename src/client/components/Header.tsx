import type { User } from '../../shared/types';

interface Props {
  user: User | null;
  cartCount: number;
  route: string;
  onNavigate: (route: string) => void;
  onLogout: () => void;
}

export function Header({ user, cartCount, route, onNavigate, onLogout }: Props) {
  const link = (target: string, label: string) => (
    <button type="button" className={route === target ? 'nav-link active' : 'nav-link'}
      onClick={() => onNavigate(target)}>{label}</button>
  );
  return (
    <header className="site-header">
      <button type="button" className="brand" onClick={() => onNavigate('home')}>
        Wattle &amp; Co.
      </button>
      <nav aria-label="Primary">
        {link('home', 'Shop')}
        {user && link('orders', 'Orders')}
        {user?.role === 'admin' && link('admin', 'Admin')}
        {link('cart', `Cart${cartCount ? ` (${cartCount})` : ''}`)}
        {user
          ? <button type="button" className="nav-link" onClick={onLogout}>Sign out ({user.name})</button>
          : link('login', 'Sign in')}
      </nav>
    </header>
  );
}
