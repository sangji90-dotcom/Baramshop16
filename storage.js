export const STORAGE_KEY = "shop-cart";

export function loadCart(storage = globalThis.localStorage) {
  if (!storage) return [];

  try {
    const value = JSON.parse(storage.getItem(STORAGE_KEY));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveCart(items, storage = globalThis.localStorage) {
  if (!storage) return;
  storage.setItem(STORAGE_KEY, JSON.stringify(items));
}
