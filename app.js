import { filterProducts } from "./search.js";
import {
  FREE_SHIPPING_MIN,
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
  const shippingProgressText = document.querySelector(
    "#shipping-progress-text",
  );
  const shippingProgressBar = document.querySelector(
    "#shipping-progress-bar",
  );
  const shippingProgressFill = document.querySelector(
    "#shipping-progress-fill",
  );
  const checkoutButton = document.querySelector("#checkout-button");
  const themeToggle = document.querySelector("#theme-toggle");
  const favoritesFilter = document.querySelector("#favorites-filter");
  const recentSection = document.querySelector("#recent-section");
  const recentProductsList = document.querySelector("#recent-products");
  const toast = document.querySelector("#toast");
  const backToTop = document.querySelector("#back-to-top");
  const productDialog = document.querySelector("#product-dialog");
  const detailImage = document.querySelector("#detail-image");
  const detailSku = document.querySelector("#detail-sku");
  const detailName = document.querySelector("#detail-name");
  const detailDescription = document.querySelector("#detail-description");
  const detailPrice = document.querySelector("#detail-price");
  const detailCloseButton = document.querySelector("#detail-close");
  const detailFavoriteButton = document.querySelector("#detail-favorite");
  const detailAddButton = document.querySelector("#detail-add-button");
  const reviewSummary = document.querySelector("#review-summary");
  const reviewList = document.querySelector("#review-list");
  const reviewForm = document.querySelector("#review-form");
  const reviewText = document.querySelector("#review-text");
  const reviewStars = document.querySelector("#review-stars");
  const orderCompleteDialog = document.querySelector("#order-complete-dialog");
  const demoOrderNumber = document.querySelector("#demo-order-number");
  const demoOrderTotal = document.querySelector("#demo-order-total");
  const orderContinueLink = document.querySelector("#order-continue");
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
  let toastTimeout = null;

  function hideToast() {
    toast.classList.remove("is-visible");
    toast.setAttribute("aria-hidden", "true");
    backToTop.classList.remove("is-toast-visible");
    clearTimeout(toastTimeout);
    toastTimeout = null;
  }

  function showToast(text, withCartLink = false) {
    toast.replaceChildren();
    const message = document.createElement("span");
    message.textContent = text;
    toast.append(message);
    if (withCartLink) {
      const link = document.createElement("a");
      link.href = "#cart-title";
      link.textContent = "장바구니 보기";
      link.addEventListener("click", hideToast);
      toast.append(document.createTextNode(" · "), link);
    }

    toast.setAttribute("aria-hidden", "false");
    toast.classList.add("is-visible");
    backToTop.classList.add("is-toast-visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      hideToast();
    }, 3500);
  }

  function updateBackToTopVisibility() {
    backToTop.hidden = window.scrollY < 420;
  }

  try {
    const savedTheme = localStorage.getItem("baram-theme");
    const initialTheme =
      savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

    function setTheme(theme, persist = false) {
      if (persist) localStorage.setItem("baram-theme", theme);
      document.documentElement.dataset.theme = theme;
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "라이트 모드 켜기" : "다크 모드 켜기",
      );
      themeToggle.textContent = theme === "dark" ? "☀" : "☾";
    }

    setTheme(initialTheme);
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setTheme(nextTheme, true);
    });

    window.addEventListener("scroll", updateBackToTopVisibility, {
      passive: true,
    });
    updateBackToTopVisibility();
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    });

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

    const productIds = new Set(originalProducts.map((product) => product.id));

    function readStoredArray(key, isValid) {
      const saved = localStorage.getItem(key);
      if (saved === null) return [];

      let value;
      try {
        value = JSON.parse(saved);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        console.warn(`저장된 ${key} 데이터를 읽지 못했습니다.`, error);
        return [];
      }

      return Array.isArray(value) ? value.filter(isValid) : [];
    }

    let favoriteIds = new Set(
      readStoredArray("baram-favorites", (id) => productIds.has(id)),
    );
    let recentProductIds = [
      ...new Set(readStoredArray("baram-recently-viewed", (id) => productIds.has(id))),
    ].slice(0, 5);
    let reviews = readStoredArray(
      "baram-reviews",
      (review) =>
        review !== null &&
        typeof review === "object" &&
        productIds.has(review.productId) &&
        Number.isInteger(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5 &&
        typeof review.content === "string" &&
        review.content.trim().length > 0 &&
        typeof review.createdAt === "string" &&
        Number.isFinite(Date.parse(review.createdAt)),
    );
    let favoritesOnly = false;
    let selectedReviewRating = 5;

    let featuredIndex = 0;
    let featuredTimer = null;
    let autoplayEnabled = true;
    let selectedProduct = null;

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
      checkoutButton.disabled = state.cart.length === 0;
      subtotalAmount.textContent = `${totals.subtotal.toLocaleString("ko-KR")}원`;
      shippingAmount.textContent = `${totals.shipping.toLocaleString("ko-KR")}원`;
      payableAmount.textContent = `${totals.payable.toLocaleString("ko-KR")}원`;
      const progress = Math.min(
        100,
        (totals.subtotal / FREE_SHIPPING_MIN) * 100,
      );
      const remaining = Math.max(0, FREE_SHIPPING_MIN - totals.subtotal);
      shippingProgressFill.style.width = `${progress}%`;
      shippingProgressBar.setAttribute(
        "aria-valuenow",
        String(Math.round(progress)),
      );
      shippingProgressBar.setAttribute(
        "aria-valuetext",
        remaining === 0
          ? "무료배송 적용"
          : `${remaining.toLocaleString("ko-KR")}원 남음`,
      );
      shippingProgressText.textContent =
        totals.subtotal === 0
          ? "상품을 담으면 무료배송까지 안내해 드릴게요."
          : remaining === 0
            ? "무료배송 혜택이 적용됐어요!"
            : `${remaining.toLocaleString("ko-KR")}원 더 담으면 무료배송!`;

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

    function updateFavoriteButton(button, product) {
      const isFavorite = favoriteIds.has(product.id);
      button.textContent = isFavorite ? "♥" : "♡";
      button.setAttribute("aria-pressed", String(isFavorite));
      button.setAttribute(
        "aria-label",
        `${isFavorite ? "찜 해제" : "찜하기"}: ${product.name}`,
      );
    }

    function toggleFavorite(product) {
      const nextFavorites = new Set(favoriteIds);
      if (nextFavorites.has(product.id)) {
        nextFavorites.delete(product.id);
      } else {
        nextFavorites.add(product.id);
      }

      localStorage.setItem(
        "baram-favorites",
        JSON.stringify([...nextFavorites]),
      );
      favoriteIds = nextFavorites;
      updateFavoriteButton(detailFavoriteButton, product);
      renderVisibleProducts();
    }

    function renderRecentProducts() {
      recentProductsList.replaceChildren();
      const recentProducts = recentProductIds
        .map((id) => originalProducts.find((product) => product.id === id))
        .filter(Boolean);
      recentSection.hidden = recentProducts.length === 0;

      for (const product of recentProducts) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        const image = document.createElement("img");
        const name = document.createElement("span");
        const price = document.createElement("strong");

        button.type = "button";
        button.className = "recent-product-button";
        button.setAttribute(
          "aria-label",
          `${product.name} 최근 본 상품 상세 보기`,
        );
        image.src = productImages[product.id];
        image.alt = "";
        image.loading = "lazy";
        name.textContent = product.name;
        price.textContent = `${product.price.toLocaleString("ko-KR")}원`;
        button.append(image, name, price);
        button.addEventListener("click", () => openProductDetail(product));
        item.append(button);
        recentProductsList.append(item);
      }
    }

    function recordRecentProduct(product) {
      const nextRecentProducts = [
        product.id,
        ...recentProductIds.filter((id) => id !== product.id),
      ].slice(0, 5);
      localStorage.setItem(
        "baram-recently-viewed",
        JSON.stringify(nextRecentProducts),
      );
      recentProductIds = nextRecentProducts;
      renderRecentProducts();
    }

    function updateReviewRating() {
      for (const button of reviewStars.querySelectorAll("[data-rating]")) {
        const rating = Number(button.dataset.rating);
        button.classList.toggle("is-selected", rating <= selectedReviewRating);
        button.setAttribute(
          "aria-pressed",
          String(rating === selectedReviewRating),
        );
      }
    }

    function renderReviews(product) {
      const productReviews = reviews
        .filter((review) => review.productId === product.id)
        .sort(
          (first, second) =>
            Date.parse(second.createdAt) - Date.parse(first.createdAt),
        );
      reviewList.replaceChildren();

      if (productReviews.length === 0) {
        reviewSummary.textContent = "아직 등록된 후기가 없습니다.";
      } else {
        const average =
          productReviews.reduce((sum, review) => sum + review.rating, 0) /
          productReviews.length;
        reviewSummary.textContent =
          `★ ${average.toFixed(1)} · 후기 ${productReviews.length}개`;
      }

      for (const review of productReviews) {
        const item = document.createElement("li");
        const heading = document.createElement("div");
        const rating = document.createElement("span");
        const date = document.createElement("time");
        const content = document.createElement("p");

        heading.className = "review-item-heading";
        rating.className = "review-rating-display";
        rating.setAttribute("aria-label", `${review.rating}점`);
        rating.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
        date.dateTime = review.createdAt;
        date.textContent = new Date(review.createdAt).toLocaleDateString("ko-KR");
        content.textContent = review.content;
        heading.append(rating, date);
        item.append(heading, content);
        reviewList.append(item);
      }
    }

    function openProductDetail(product) {
      stopFeaturedAutoplay();
      recordRecentProduct(product);
      selectedProduct = product;
      detailImage.src = productImages[product.id];
      detailImage.alt = `${product.name} 상품 사진`;
      detailSku.textContent = `SKU · ${product.id}`;
      detailName.textContent = product.name;
      detailDescription.textContent = productDescriptions[product.id];
      detailPrice.textContent = `${product.price.toLocaleString("ko-KR")}원`;
      updateFavoriteButton(detailFavoriteButton, product);
      selectedReviewRating = 5;
      updateReviewRating();
      renderReviews(product);
      detailAddButton.setAttribute(
        "aria-label",
        `${product.name} 장바구니 담기`,
      );
      productDialog.showModal();
    }

    function update(change) {
      let updated = false;
      try {
        state.cart = change();
        saveCart(localStorage, state.cart);
        message.textContent = "";
        updated = true;
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        message.textContent =
          `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
      }
      renderCart();
      return updated;
    }

    renderCart();
    renderRecentProducts();

    detailCloseButton.addEventListener("click", () => productDialog.close());
    detailFavoriteButton.addEventListener("click", () => {
      if (selectedProduct) toggleFavorite(selectedProduct);
    });
    detailAddButton.addEventListener("click", () => {
      if (
        selectedProduct &&
        update(() => addItem(state.cart, selectedProduct.id, 1))
      ) {
        showToast(`${selectedProduct.name}을 담았어요!`, true);
        productDialog.close();
      }
    });
    reviewStars.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-rating]");
      if (!button) return;
      selectedReviewRating = Number(button.dataset.rating);
      updateReviewRating();
    });
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!selectedProduct) return;

      const content = reviewText.value.trim();
      if (!content) {
        reviewText.focus();
        return;
      }

      const nextReviews = [
        ...reviews,
        {
          productId: selectedProduct.id,
          rating: selectedReviewRating,
          content,
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("baram-reviews", JSON.stringify(nextReviews));
      reviews = nextReviews;
      reviewForm.reset();
      selectedReviewRating = 5;
      updateReviewRating();
      renderReviews(selectedProduct);
      showToast("후기를 등록했어요!");
    });
    productDialog.addEventListener("click", (event) => {
      if (event.target === productDialog) productDialog.close();
    });
    productDialog.addEventListener("close", () => {
      selectedProduct = null;
      startFeaturedAutoplay();
    });

    checkoutButton.addEventListener("click", () => {
      if (state.cart.length === 0) return;

      const totals = summarize(state.cart, originalProducts);
      demoOrderNumber.textContent = `DEMO-${Date.now()}`;
      demoOrderTotal.textContent = `${totals.payable.toLocaleString("ko-KR")}원`;
      if (update(() => [])) {
        stopFeaturedAutoplay();
        orderCompleteDialog.showModal();
      }
    });
    orderContinueLink.addEventListener("click", () => {
      orderCompleteDialog.close();
    });
    orderCompleteDialog.addEventListener("click", (event) => {
      if (event.target === orderCompleteDialog) {
        orderCompleteDialog.close();
      }
    });
    orderCompleteDialog.addEventListener("close", startFeaturedAutoplay);

    favoritesFilter.addEventListener("click", () => {
      favoritesOnly = !favoritesOnly;
      favoritesFilter.setAttribute("aria-pressed", String(favoritesOnly));
      renderVisibleProducts();
    });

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

        const imageButton = document.createElement("button");
        imageButton.type = "button";
        imageButton.className = "product-image-button";
        imageButton.setAttribute("aria-label", `${product.name} 상세 보기`);
        imageButton.append(image);
        imageButton.addEventListener("click", () => openProductDetail(product));

        const favoriteButton = document.createElement("button");
        favoriteButton.type = "button";
        favoriteButton.className = "favorite-toggle";
        updateFavoriteButton(favoriteButton, product);
        favoriteButton.addEventListener("click", () => toggleFavorite(product));

        const media = document.createElement("div");
        media.className = "product-card-media";
        media.append(imageButton, favoriteButton);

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

        const detailButton = document.createElement("button");
        detailButton.type = "button";
        detailButton.className = "product-detail-button";
        detailButton.textContent = "상세 보기";
        detailButton.setAttribute("aria-label", `${product.name} 상세 보기`);
        detailButton.addEventListener("click", () => openProductDetail(product));

        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "product-add-button";
        addButton.textContent = "장바구니 담기";
        addButton.setAttribute("aria-label", `${product.name} 장바구니 담기`);
        addButton.addEventListener("click", () => {
          if (update(() => addItem(state.cart, product.id, 1))) {
            showToast(`${product.name}을 담았어요!`, true);
          }
        });

        const actions = document.createElement("div");
        actions.className = "product-card-actions";
        actions.append(detailButton, addButton);

        const productInfo = document.createElement("div");
        productInfo.className = "product-info";

        const productNumber = document.createElement("span");
        productNumber.className = "product-number";
        productNumber.textContent = `SKU · ${product.id}`;

        productInfo.append(brand, productNumber);
        cardBody.append(productInfo, name, price, actions);
        card.append(media, cardBody);
        productList.append(card);
      }
    }

    function renderVisibleProducts() {
      const filteredProducts = filterProducts(originalProducts, searchInput.value);
      const productsToRender = filteredProducts.filter(
        (product) => !favoritesOnly || favoriteIds.has(product.id),
      );
      if (sortSelect.value === "price-asc") {
        productsToRender.sort((first, second) => first.price - second.price);
      } else if (sortSelect.value === "price-desc") {
        productsToRender.sort((first, second) => second.price - first.price);
      }

      renderProducts(productsToRender);
      message.textContent =
        productsToRender.length === 0
          ? favoritesOnly && favoriteIds.size === 0
            ? "찜한 상품이 없습니다."
            : "검색 결과가 없습니다. 검색어를 바꾸거나 초기화해 보세요."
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
