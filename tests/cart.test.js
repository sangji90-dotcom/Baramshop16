import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateCartTotal,
  addToCart,
  removeFromCart,
} from "../cart.js";

const products = [
  { id: 1, price: 1000 },
  { id: 2, price: 2500 },
];

test("cart total is calculated from quantity and price", () => {
  assert.equal(
    calculateCartTotal([{ id: 1, quantity: 2 }, { id: 2, quantity: 1 }], products),
    4500,
  );
});

test("addToCart combines the same product", () => {
  assert.deepEqual(addToCart([{ id: 1, quantity: 1 }], 1, 2), [
    { id: 1, quantity: 3 },
  ]);
});

test("removeFromCart removes a product", () => {
  assert.deepEqual(
    removeFromCart([{ id: 1, quantity: 1 }, { id: 2, quantity: 1 }], 1),
    [{ id: 2, quantity: 1 }],
  );
});
