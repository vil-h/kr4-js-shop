const MAX_QUANTITY = 99;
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
          x.qty <= MAX_QUANTITY,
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
let noticeTimer;
function announce(text) {
  clearTimeout(noticeTimer);
  status.textContent = text;
  status.classList.add("is-visible");
  noticeTimer = setTimeout(() => {
    status.classList.remove("is-visible");
    status.textContent = "";
  }, 3200);
}
let purchaseCleanup = () => {};
function purchaseFeedback(p, buy) {
  purchaseCleanup();
  announce(p.title + " добавлен в корзину.");
  if (!buy) return;
  const animations = [];
  let copy;
  buy.textContent = "✓ Добавлено";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    animations.push(buy.animate([
      { transform: "scale(1)" }, { transform: "scale(.96)" },
      { transform: "scale(1)" }
    ], { duration: 500 }));
    const target = [...document.querySelectorAll(".cart-link")].find((link) => {
      const box = link.getBoundingClientRect();
      return link.checkVisibility() && box.top >= 0 && box.left >= 0 &&
        box.bottom <= innerHeight && box.right <= innerWidth;
    });
    if (target) {
      animations.push(target.querySelector("[data-count]").animate([
        { transform: "scale(1)" }, { transform: "scale(1.25)" },
        { transform: "scale(1)" }
      ], { duration: 600 }));
      const visual = buy.closest(".product-card").querySelector(".product-card__visual");
      const source = visual.firstElementChild;
      let start = source.getBoundingClientRect();
      if (start.bottom <= 0 || start.top >= innerHeight) start = buy.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      if (start.bottom > 0 && start.top < innerHeight) {
        copy = source.cloneNode(true);
        copy.classList.add("flying-product");
        copy.setAttribute("aria-hidden", "true");
        Object.assign(copy.style, { left: start.left + "px", top: start.top + "px" });
        document.body.append(copy);
        animations.push(copy.animate([
          { transform: "translate(0, 0) scale(1)", opacity: .9 },
          { transform: `translate(${end.left + end.width / 2 - start.left - 24}px, ${end.top + end.height / 2 - start.top - 24}px) scale(.25)`, opacity: 0 }
        ], { duration: 600, easing: "ease-in-out", fill: "forwards" }));
      }
    }
  }
  const timer = setTimeout(() => purchaseCleanup(), 900);
  purchaseCleanup = () => {
    clearTimeout(timer);
    animations.forEach((animation) => animation.cancel());
    copy?.remove();
    buy.textContent = "В корзину";
    purchaseCleanup = () => {};
  };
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
function add(id, buy) {
  const p = findProduct(id);
  if (!p?.isAvailable) return;
  const row = cart.find((x) => x.id === id);
  if (row && row.qty >= MAX_QUANTITY) {
    purchaseCleanup();
    announce(`Максимум ${MAX_QUANTITY} единиц каждого товара.`);
    return;
  }
  if (row) row.qty++;
  else cart.push({ id, qty: 1 });
  save();
  purchaseFeedback(p, buy);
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
  const buy = button("В корзину", (event) => add(p.id, event.currentTarget));
  buy.disabled = !p.isAvailable;
  body.append(link, buy, favoriteButton(p));
  a.append(visual, body);
  return a;
}
