(async function showProducts() {
  const productList = document.querySelector("#products");
  const message = document.querySelector("#message");
  const productImages = {
    P01: "./images/mug.png",
    P02: "./images/tote.webp",
    P03: "./images/notebook.webp",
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

    const validProducts = products.filter(
      (product) => Number.isInteger(product?.price) && product.price >= 0,
    );
    if (validProducts.length === 0) {
      message.textContent = "등록된 상품이 없습니다.";
      return;
    }

    productList.replaceChildren();
    for (const product of validProducts) {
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
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
})();
