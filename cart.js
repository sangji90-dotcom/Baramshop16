export function calculateCartTotal(items, products) {
  return items.reduce((total, item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    return product ? total + product.price * item.quantity : total;
  }, 0);
}

export function addToCart(items, productId, quantity = 1) {
  const nextItems = items.map((item) => ({ ...item }));
  const existing = nextItems.find((item) => item.id === productId);

  if (existing) {
    existing.quantity += quantity;
  } else {
    nextItems.push({ id: productId, quantity });
  }

  return nextItems;
}

export function removeFromCart(items, productId) {
  return items.filter((item) => item.id !== productId);
}
