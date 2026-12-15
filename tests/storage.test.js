import test from "node:test";
import assert from "node:assert/strict";
import { loadCart, saveCart } from "../storage.js";

function createMemoryStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem() {
      return value;
    },
    setItem(_key, nextValue) {
      value = nextValue;
    },
  };
}

test("cart is saved and restored", () => {
  const storage = createMemoryStorage();
  saveCart([{ id: 1, quantity: 2 }], storage);
  assert.deepEqual(loadCart(storage), [{ id: 1, quantity: 2 }]);
});

test("invalid saved data is treated as an empty cart", () => {
  const storage = createMemoryStorage("invalid-json");
  assert.deepEqual(loadCart(storage), []);
});
