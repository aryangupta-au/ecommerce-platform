export const findUserByEmail = (store, email) => store.users.find((u) => u.email === email);
export const findUserById = (store, id) => store.users.find((u) => u.id === id);
export function publicUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}
