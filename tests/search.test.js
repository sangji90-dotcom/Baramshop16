import test from "node:test";
import assert from "node:assert/strict";
import { searchProducts } from "../search.js";

const products = [
  { id: 1, name: "캠퍼스 티셔츠", category: "의류" },
  { id: 2, name: "머그컵", category: "생활" },
];

test("search matches product name", () => {
  assert.deepEqual(searchProducts(products, "티셔츠"), [products[0]]);
});

test("search does not match product category", () => {
  assert.deepEqual(searchProducts(products, "생활"), []);
});

test("empty search returns every product", () => {
  assert.deepEqual(searchProducts(products, ""), products);
});
