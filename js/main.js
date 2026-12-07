const popular = document.querySelector(".product-grid");
if (popular && !popular.id)
  popular.replaceChildren(...products.slice(0, 3).map(card));
save();
