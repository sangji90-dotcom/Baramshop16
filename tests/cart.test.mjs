import test from "node:test";
import assert from "node:assert/strict";
import {
  MIN_QTY,
  MAX_QTY,
  isValidQuantity,
  addItem,
  setQuantity,
  removeItem,
} from "../cart.js";

test("수량은 1부터 99까지의 정수만 허용", () => {
  assert.equal(isValidQuantity(MIN_QTY), true);
  assert.equal(isValidQuantity(MAX_QTY), true);
  assert.equal(isValidQuantity(0), false);
  assert.equal(isValidQuantity(100), false);
  assert.equal(isValidQuantity(1.5), false);
});

test("같은 상품을 다시 담으면 수량이 더해짐", () => {
  let cart = addItem([], "P01", 1);
  cart = addItem(cart, "P01", 1);
  assert.deepEqual(cart, [{ productId: "P01", quantity: 2 }]);
});

test("잘못된 수량 변경은 기존 장바구니를 바꾸지 않음", () => {
  const cart = [{ productId: "P01", quantity: 2 }];
  assert.throws(() => setQuantity(cart, "P01", -1), RangeError);
  assert.deepEqual(cart, [{ productId: "P01", quantity: 2 }]);
});

test("수량을 더한 결과가 99를 넘으면 기존 장바구니를 바꾸지 않음", () => {
  const cart = [{ productId: "P01", quantity: 99 }];
  assert.throws(
    () => addItem(cart, "P01", 1),
    { name: "RangeError", message: "허용되지 않는 수량: 100" },
  );
  assert.deepEqual(cart, [{ productId: "P01", quantity: 99 }]);
});

test("삭제하면 빈 장바구니", () => {
  assert.deepEqual(removeItem([{ productId: "P01", quantity: 2 }], "P01"), []);
});
