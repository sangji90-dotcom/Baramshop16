import { filterProducts } from "./search.js";

(async function showProducts() {
  const productList = document.querySelector("#products");
  const message = document.querySelector("#message");
  const searchInput =
    document.querySelector("#search") || document.querySelector("#product-search");
  const productImages = {
    P01: "./images/mug_photo.png",
    P02: "./images/pouch_photo.png",
    P03: "./images/desk_scene.png",
  };

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      message.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      return;
    }

    const originalProducts = products.filter(
      (product) => Number.isInteger(product?.price) && product.price >= 0,
    );
    if (originalProducts.length === 0) {
      message.textContent = "등록된 상품이 없습니다.";
      return;
    }

    searchInput.id = "search";
    const searchLabel = searchInput.parentElement.querySelector("label");
    if (searchLabel) searchLabel.htmlFor = "search";

    let resetButton = document.querySelector("#reset");
    if (!resetButton) {
      resetButton = document.createElement("button");
      resetButton.id = "reset";
      resetButton.type = "button";
      resetButton.textContent = "검색 초기화";
      searchInput.parentElement.append(resetButton);
    }

    function renderProducts(productsToRender) {
      productList.replaceChildren();
      for (const product of productsToRender) {
        const card = document.createElement("li");
        card.className = "product-card";

        const image = document.createElement("img");
        image.className = "product-image";
        image.src = productImages[product.id];
        image.alt = `${product.name} 상품 사진`;
        image.loading = "lazy";
        image.decoding = "async";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `${product.name} 담기`;

        card.append(image, name, price, button);
        productList.append(card);
      }
    }

    renderProducts(originalProducts);
    searchInput.addEventListener("input", () => {
      const filteredProducts = filterProducts(originalProducts, searchInput.value);
      if (filteredProducts.length === 0) {
        productList.replaceChildren();
        message.textContent =
          "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
        return;
      }

      message.textContent = "";
      renderProducts(filteredProducts);
    });
    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      message.textContent = "";
      renderProducts(originalProducts);
    });
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
})();
