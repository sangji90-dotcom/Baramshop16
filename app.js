import { filterProducts } from "./search.js";
import {
  addItem,
  removeItem,
  setQuantity,
  summarize,
  totalQuantity,
} from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

(async function showProducts() {
  const productList = document.querySelector("#products");
  const message = document.querySelector("#message");
  const count = document.querySelector("#count");
  const cartList = document.querySelector("#cart");
  const cartEmpty = document.querySelector("#cart-empty");
  const cartCount = document.querySelector("#cart-count");
  const summary = document.querySelector("#summary");
  const subtotalAmount = document.querySelector("#subtotal");
  const shippingAmount = document.querySelector("#shipping");
  const payableAmount = document.querySelector("#payable");
  const featuredImage = document.querySelector("#featured-image");
  const featuredName = document.querySelector("#featured-name");
  const featuredDescription = document.querySelector("#featured-description");
  const featuredPosition = document.querySelector("#featured-position");
  const featuredPrice = document.querySelector("#featured-price");
  const featuredIndicators = document.querySelector("#featured-indicators");
  const featuredPrevious = document.querySelector("#featured-previous");
  const featuredNext = document.querySelector("#featured-next");
  const featuredAutoplayToggle = document.querySelector(
    "#featured-autoplay-toggle",
  );
  const state = { cart: [] };
  const searchInput =
    document.querySelector("#search") || document.querySelector("#product-search");
  const sortSelect = document.querySelector("#sort");
  const productImages = {
    P01: "./images/mug_photo.png",
    P02: "./images/pouch_photo.png",
    P03: "./images/desk_scene.png",
  };
  const productDescriptions = {
    P01: "따뜻한 음료와 함께하는 하루의 작은 휴식.",
    P02: "외출할 때 필요한 소지품을 담아 함께해요.",
    P03: "떠오른 생각과 하루의 기록을 차곡차곡.",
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

    let featuredIndex = 0;
    let featuredTimer = null;
    let autoplayEnabled = true;

    function stopFeaturedAutoplay() {
      if (featuredTimer !== null) {
        clearInterval(featuredTimer);
        featuredTimer = null;
      }
    }

    function startFeaturedAutoplay() {
      stopFeaturedAutoplay();
      if (!autoplayEnabled || originalProducts.length < 2) return;

      featuredTimer = setInterval(() => {
        featuredIndex = (featuredIndex + 1) % originalProducts.length;
        renderFeaturedProduct();
      }, 3000);
    }

    function setFeaturedProduct(index) {
      featuredIndex = index;
      renderFeaturedProduct();
      startFeaturedAutoplay();
    }

    function updateAutoplayControl() {
      featuredAutoplayToggle.textContent = autoplayEnabled ? "일시정지" : "재생";
      featuredAutoplayToggle.setAttribute(
        "aria-label",
        autoplayEnabled ? "상품 자동 넘김 일시정지" : "상품 자동 넘김 재생",
      );
      featuredAutoplayToggle.setAttribute(
        "aria-pressed",
        String(!autoplayEnabled),
      );
      featuredDescription.parentElement.setAttribute(
        "aria-live",
        autoplayEnabled ? "off" : "polite",
      );
    }

    function renderFeaturedProduct() {
      const product = originalProducts[featuredIndex];
      featuredImage.src = productImages[product.id];
      featuredImage.alt = `${product.name} 상품 사진`;
      featuredName.textContent = product.name;
      featuredDescription.textContent = productDescriptions[product.id];
      featuredPosition.textContent =
        `${String(featuredIndex + 1).padStart(2, "0")} / ${String(originalProducts.length).padStart(2, "0")}`;
      featuredPrice.textContent = `${product.price.toLocaleString("ko-KR")}원`;

      for (const [index, indicator] of Array.from(
        featuredIndicators.children,
      ).entries()) {
        indicator.classList.toggle("is-active", index === featuredIndex);
        indicator.setAttribute(
          "aria-current",
          index === featuredIndex ? "true" : "false",
        );
      }
    }

    originalProducts.forEach((product, index) => {
      const indicator = document.createElement("button");
      indicator.type = "button";
      indicator.className = "featured-indicator";
      indicator.setAttribute("aria-label", `${product.name} 소개 보기`);
      indicator.addEventListener("click", () => {
        setFeaturedProduct(index);
      });
      featuredIndicators.append(indicator);
    });

    featuredPrevious.addEventListener("click", () => {
      setFeaturedProduct(
        (featuredIndex - 1 + originalProducts.length) % originalProducts.length,
      );
    });
    featuredNext.addEventListener("click", () => {
      setFeaturedProduct((featuredIndex + 1) % originalProducts.length);
    });
    featuredAutoplayToggle.addEventListener("click", () => {
      autoplayEnabled = !autoplayEnabled;
      updateAutoplayControl();
      if (autoplayEnabled) {
        startFeaturedAutoplay();
      } else {
        stopFeaturedAutoplay();
      }
    });
    updateAutoplayControl();
    renderFeaturedProduct();
    startFeaturedAutoplay();

    const restoredCart = loadCart(localStorage, originalProducts);
    state.cart = restoredCart.cart;
    if (restoredCart.warning) {
      message.textContent = restoredCart.warning;
    }

    function renderCart() {
      cartList.replaceChildren();
      cartCount.textContent = String(totalQuantity(state.cart));
      const totals = summarize(state.cart, originalProducts);
      cartEmpty.hidden = state.cart.length > 0;
      subtotalAmount.textContent = `${totals.subtotal.toLocaleString("ko-KR")}원`;
      shippingAmount.textContent = `${totals.shipping.toLocaleString("ko-KR")}원`;
      payableAmount.textContent = `${totals.payable.toLocaleString("ko-KR")}원`;

      if (state.cart.length === 0) {
        summary.textContent = "장바구니가 비어 있습니다.";
        return;
      }

      summary.textContent =
        `소계 ${totals.subtotal.toLocaleString("ko-KR")}원 · 배송비 ${totals.shipping.toLocaleString("ko-KR")}원 · 합계 ${totals.payable.toLocaleString("ko-KR")}원`;
      for (const item of state.cart) {
        const product = originalProducts.find(
          (candidate) => candidate.id === item.productId,
        );
        if (!product) continue;

        const row = document.createElement("li");
        row.className = "cart-item";

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const name = document.createElement("span");
        name.className = "cart-item-name";
        name.textContent = product.name;

        const price = document.createElement("span");
        price.className = "cart-item-price";
        price.textContent = `개당 ${product.price.toLocaleString("ko-KR")}원`;

        const lineTotal = document.createElement("span");
        lineTotal.className = "cart-item-total";
        lineTotal.textContent =
          `합계 ${(product.price * item.quantity).toLocaleString("ko-KR")}원`;
        details.append(name, price, lineTotal);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const quantityLabel = document.createElement("label");
        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.min = "1";
        quantityInput.max = "99";
        quantityInput.step = "1";
        quantityInput.value = item.quantity;
        quantityInput.id = `cart-quantity-${product.id}`;
        quantityLabel.htmlFor = quantityInput.id;
        quantityLabel.textContent = `${product.name} 수량`;

        quantityInput.addEventListener("change", () => {
          update(() =>
            setQuantity(state.cart, item.productId, Number(quantityInput.value)),
          );
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = `${product.name} 삭제`;
        removeButton.addEventListener("click", () => {
          update(() => removeItem(state.cart, item.productId));
        });

        controls.append(quantityLabel, quantityInput, removeButton);
        row.append(details, controls);
        cartList.append(row);
      }
    }

    function update(change) {
      try {
        state.cart = change();
        saveCart(localStorage, state.cart);
        message.textContent = "";
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        message.textContent =
          `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
      }
      renderCart();
    }

    renderCart();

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
      count.textContent = `상품 ${productsToRender.length}개`;
      for (const product of productsToRender) {
        const card = document.createElement("li");
        card.className = "product-card";

        const image = document.createElement("img");
        image.className = "product-image";
        image.src = productImages[product.id];
        image.alt = `${product.name} 상품 사진`;
        image.loading = "lazy";
        image.decoding = "async";

        const cardBody = document.createElement("div");
        cardBody.className = "product-card-body";

        const brand = document.createElement("p");
        brand.className = "product-brand";
        brand.textContent = "바람상점";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "장바구니 담기";
        button.setAttribute("aria-label", `${product.name} 장바구니 담기`);
        button.addEventListener("click", () => {
          update(() => addItem(state.cart, product.id, 1));
        });

        const productInfo = document.createElement("div");
        productInfo.className = "product-info";

        const productNumber = document.createElement("span");
        productNumber.className = "product-number";
        productNumber.textContent = `SKU · ${product.id}`;

        productInfo.append(brand, productNumber);
        cardBody.append(productInfo, name, price, button);
        card.append(image, cardBody);
        productList.append(card);
      }
    }

    function renderVisibleProducts() {
      const filteredProducts = filterProducts(originalProducts, searchInput.value);
      const productsToRender = [...filteredProducts];
      if (sortSelect.value === "price-asc") {
        productsToRender.sort((first, second) => first.price - second.price);
      } else if (sortSelect.value === "price-desc") {
        productsToRender.sort((first, second) => second.price - first.price);
      }

      renderProducts(productsToRender);
      message.textContent =
        productsToRender.length === 0
          ? "검색 결과가 없습니다. 검색어를 바꾸거나 초기화해 보세요."
          : "";
    }

    renderVisibleProducts();
    searchInput.addEventListener("input", renderVisibleProducts);
    sortSelect.addEventListener("change", renderVisibleProducts);
    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      renderVisibleProducts();
    });
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
})();
