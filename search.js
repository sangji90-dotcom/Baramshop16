export function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return [...products];

  return products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(normalizedQuery),
  );
}
