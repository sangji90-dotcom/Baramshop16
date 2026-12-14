(function (globalScope) {
  const STORAGE_KEY = "shop-cart";

  function loadCart(storage = globalScope.localStorage) {
    if (!storage) return [];

    try {
      const value = JSON.parse(storage.getItem(STORAGE_KEY));
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function saveCart(items, storage = globalScope.localStorage) {
    if (!storage) return;
    storage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  globalScope.Storage = { loadCart, saveCart, STORAGE_KEY };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { loadCart, saveCart, STORAGE_KEY };
  }
})(typeof window !== "undefined" ? window : globalThis);
