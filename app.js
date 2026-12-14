(async function showProducts() {
  const productList = document.querySelector("#product-list");
  const productImages = {
    P01: "./images/mug.png",
    P02: "./images/tote.webp",
    P03: "./images/notebook.webp",
  };

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`상품 목록 요청 실패: ${response.status}`);
    }

    const products = await response.json();
    productList.replaceChildren(
      ...products.map((product) => {
        const card = document.createElement("article");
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

        card.append(image, name, price);
        return card;
      }),
    );
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    productList.textContent = "상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
})();
