export const findOrder = (store, id) => store.orders.find((o) => o.id === id);
export const ordersForUser = (store, userId) => store.orders.filter((o) => o.userId === userId);
export const allOrders = (store) => [...store.orders].reverse();
