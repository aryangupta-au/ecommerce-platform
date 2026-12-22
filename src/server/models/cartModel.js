export function getCartMap(store, userId) {
  if (!store.carts.has(userId)) store.carts.set(userId, new Map());
  return store.carts.get(userId);
}
export function clearCart(store, userId) {
  store.carts.set(userId, new Map());
}
