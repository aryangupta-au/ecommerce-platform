import { useCallback, useEffect, useState } from 'react';
import { api, getToken } from '../api/client';
import type { Cart } from '../../shared/types';

export function useCart() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!getToken()) { setCart(null); return; }
    try { setCart((await api.cart()).cart); setError(null); }
    catch (e) { setError((e as Error).message); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const add = useCallback(async (productId: string, quantity = 1) => {
    setCart((await api.addToCart(productId, quantity)).cart);
  }, []);
  const setQuantity = useCallback(async (productId: string, quantity: number) => {
    setCart((await api.setCartQuantity(productId, quantity)).cart);
  }, []);
  const remove = useCallback(async (productId: string) => {
    setCart((await api.removeFromCart(productId)).cart);
  }, []);

  return { cart, error, refresh, add, setQuantity, remove };
}
