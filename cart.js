export const MIN_QTY = 1;
export const MAX_QTY = 99;

export function isValidQuantity(qty) {
  return Number.isInteger(qty) && qty >= MIN_QTY && qty <= MAX_QTY;
}

function assertValidQuantity(qty) {
  if (!isValidQuantity(qty)) {
    throw new RangeError(`허용되지 않는 수량: ${qty}`);
  }
}

export function addItem(cart, productId, qty = 1) {
  assertValidQuantity(qty);
  const existingItem = cart.find((item) => item.productId === productId);
  if (!existingItem) {
    return [...cart, { productId, quantity: qty }];
  }

  const nextQuantity = existingItem.quantity + qty;
  assertValidQuantity(nextQuantity);
  return cart.map((item) =>
    item.productId === productId
      ? { ...item, quantity: nextQuantity }
      : item,
  );
}

export function setQuantity(cart, productId, qty) {
  assertValidQuantity(qty);
  return cart.map((item) =>
    item.productId === productId ? { ...item, quantity: qty } : item,
  );
}

export function removeItem(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}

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
