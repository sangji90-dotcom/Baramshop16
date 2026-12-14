(function (globalScope) {
  function searchProducts(products, query) {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [...products];

    return products.filter((product) =>
      `${product.name} ${product.category}`.toLowerCase().includes(normalizedQuery),
    );
  }

  globalScope.Search = { searchProducts };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { searchProducts };
  }
})(typeof window !== "undefined" ? window : globalThis);
