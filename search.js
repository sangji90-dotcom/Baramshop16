export function normalizeQuery(text) {
  return text.trim().toLowerCase();
}

export function filterProducts(products, text) {
  const query = normalizeQuery(text);
  if (!query) return products.slice();

  return products.filter((product) =>
    String(product.name ?? "").toLowerCase().includes(query),
  );
}

export function searchProducts(products, query) {
  return filterProducts(products, query);
}
