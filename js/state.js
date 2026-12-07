const categoryNames = {
  text: "Текст",
  code: "Код",
  image: "Изображения",
  search: "Поиск",
};
const money = (value) => new Intl.NumberFormat("ru-RU").format(value) + " ₸";
const findProduct = (id) => products.find((p) => p.id === Number(id));
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
let savedCart = read("neuro-cart", []);
let cart = Array.isArray(savedCart)
  ? savedCart
      .filter(
        (x) =>
          x &&
          Number.isInteger(x.id) &&
          findProduct(x.id)?.isAvailable &&
          Number.isInteger(x.qty) &&
          x.qty > 0 &&
          x.qty <= 99,
      )
      .filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i)
  : [];
let savedFavorites = read("neuro-favorites", []);
let favorites = Array.isArray(savedFavorites)
  ? [
      ...new Set(
        savedFavorites.filter((id) => Number.isInteger(id) && findProduct(id)),
      ),
    ]
  : [];
let discount = read("neuro-discount", false) === true;
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.classList.add(...cls.split(" "));
  return e;
}
const status = el("p", "", "shop-status");
status.setAttribute("role", "status");
document.querySelector("main").append(status);
function announce(text) {
  status.textContent = text;
}
function save() {
  try {
    localStorage.setItem("neuro-cart", JSON.stringify(cart));
    localStorage.setItem("neuro-favorites", JSON.stringify(favorites));
    localStorage.setItem("neuro-discount", JSON.stringify(discount));
  } catch {
    announce(
      "Хранилище недоступно: изменения сохранятся только до перезагрузки.",
    );
  }
  document
    .querySelectorAll("[data-count]")
    .forEach((e) => (e.textContent = cart.reduce((s, x) => s + x.qty, 0)));
}
function button(text, fn) {
  const b = el("button", text, "button");
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
function add(id) {
  const p = findProduct(id);
  if (!p?.isAvailable) return;
  const row = cart.find((x) => x.id === id);
  if (row && row.qty >= 99) {
    announce("Максимум 99 единиц товара.");
    return;
  }
  if (row) row.qty++;
  else cart.push({ id, qty: 1 });
  save();
  announce(p.title + " добавлен в корзину.");
}
function favoriteButton(p) {
  const b = button("", () => {
    favorites = favorites.includes(p.id)
      ? favorites.filter((id) => id !== p.id)
      : [...favorites, p.id];
    save();
    sync();
    if (document.querySelector("#filters")?.elements.favorites.checked)
      renderCatalog();
  });
  function sync() {
    b.textContent = favorites.includes(p.id)
      ? "♥ В избранном"
      : "♡ В избранное";
    b.setAttribute("aria-pressed", favorites.includes(p.id));
    b.setAttribute("aria-label", b.textContent + ": " + p.title);
  }
  sync();
  return b;
}
function card(p) {
  const a = el("article", undefined, "product-card");
  const visual = el("div", undefined, "product-card__visual");
  if (p.image) {
    const img = el("img");
    img.src = p.image;
    img.alt = "Логотип " + p.title;
    img.width = 64;
    img.height = 64;
    visual.append(img);
  } else visual.append(el("strong", p.title));
  const body = el("div", undefined, "product-card__body");
  body.append(
    el("h2", p.title),
    el("p", p.description),
    el("p", categoryNames[p.category] + " · Рейтинг " + p.rating),
    el("p", p.isAvailable ? "В наличии" : "Нет в наличии"),
    el("strong", money(p.price)),
  );
  const link = el("a", "Подробнее →");
  link.href = "product.html?id=" + p.id;
  const buy = button("В корзину", () => add(p.id));
  buy.disabled = !p.isAvailable;
  body.append(link, buy, favoriteButton(p));
  a.append(visual, body);
  return a;
}
