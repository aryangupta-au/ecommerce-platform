import type {
  ApiErrorBody, Cart, Category, Order, Payment, Product, ProductPage, ProductQuery,
  ShippingAddress, User,
} from '../../shared/types';

const TOKEN_KEY = 'shop.token';

export class ApiClientError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export function getToken(): string | null { return localStorage.getItem(TOKEN_KEY); }
export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const payload = (await response.json().catch(() => ({}))) as T & Partial<ApiErrorBody>;
  if (!response.ok) {
    throw new ApiClientError(response.status, payload.error?.code ?? 'UNKNOWN',
      payload.error?.message ?? `Request failed (${response.status})`);
  }
  return payload;
}

const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) });

export const api = {
  categories: () => request<{ categories: Category[] }>('/api/categories'),
  products: (query: ProductQuery = {}) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') params.set(key, String(value));
    }
    return request<ProductPage>(`/api/products?${params.toString()}`);
  },
  product: (idOrSlug: string) => request<{ product: Product }>(`/api/products/${idOrSlug}`),
  register: (name: string, email: string, password: string) =>
    post<{ user: User; token: string }>('/api/auth/register', { name, email, password }),
  login: (email: string, password: string) =>
    post<{ user: User; token: string }>('/api/auth/login', { email, password }),
  me: () => request<{ user: User }>('/api/auth/me'),
  logout: () => post<{ ok: boolean }>('/api/auth/logout', {}),
  cart: () => request<{ cart: Cart }>('/api/cart'),
  addToCart: (productId: string, quantity = 1) =>
    post<{ cart: Cart }>('/api/cart/items', { productId, quantity }),
  setCartQuantity: (productId: string, quantity: number) =>
    request<{ cart: Cart }>(`/api/cart/items/${productId}`,
      { method: 'PATCH', body: JSON.stringify({ quantity }) }),
  removeFromCart: (productId: string) =>
    request<{ cart: Cart }>(`/api/cart/items/${productId}`, { method: 'DELETE' }),
  checkout: (shipping: ShippingAddress) => post<{ order: Order }>('/api/checkout', { shipping }),
  /** Mock gateway: sends only the last four digits, never a full card number. */
  payOrder: (orderId: string, cardLast4: string) =>
    post<{ order: Order; payment: Payment }>(`/api/orders/${orderId}/pay`,
      { method: 'mock-card', cardLast4 }),
  orders: () => request<{ orders: Order[] }>('/api/orders'),
  adminCreateProduct: (input: Partial<Product>) =>
    post<{ product: Product }>('/api/admin/products', input),
  adminUpdateProduct: (id: string, patch: Partial<Product>) =>
    request<{ product: Product }>(`/api/admin/products/${id}`,
      { method: 'PATCH', body: JSON.stringify(patch) }),
  adminDeleteProduct: (id: string) =>
    request<{ product: Product }>(`/api/admin/products/${id}`, { method: 'DELETE' }),
  adminSetOrderStatus: (id: string, status: Order['status']) =>
    request<{ order: Order }>(`/api/admin/orders/${id}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) }),
};
