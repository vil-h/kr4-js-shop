function renderCatalog() {
  const root = document.querySelector("#catalog");
  if (!root) return;
  const f = document.querySelector("#filters").elements;
  let list = products.filter(
    (p) =>
      p.title
        .toLocaleLowerCase()
        .includes(f.search.value.trim().toLocaleLowerCase()) &&
      (!f.category.value || p.category === f.category.value) &&
      (!f.available.checked || p.isAvailable) &&
      (!f.favorites.checked || favorites.includes(p.id)),
  );
  list = [...list].sort((a, b) =>
    f.sort.value === "asc"
      ? a.price - b.price
      : f.sort.value === "desc"
        ? b.price - a.price
        : f.sort.value === "name"
          ? a.title.localeCompare(b.title)
          : a.id - b.id,
  );
  root.replaceChildren(...list.map(card));
  document.querySelector("#found").textContent =
    "Найдено товаров: " + list.length;
  if (!list.length)
    root.append(
      el("p", "Ничего не найдено. Измените запрос или сбросьте фильтры."),
      button("Сбросить фильтры", () =>
        document.querySelector("#filters").reset(),
      ),
    );
}
const filters = document.querySelector("#filters");
if (filters) {
  filters.addEventListener("input", renderCatalog);
  filters.addEventListener("change", renderCatalog);
  filters.addEventListener("submit", (e) => e.preventDefault());
  filters.addEventListener("reset", () => setTimeout(renderCatalog, 0));
  renderCatalog();
}
const detail = document.querySelector("#product-detail");
if (detail) {
  const p = findProduct(new URLSearchParams(location.search).get("id"));
  if (p) {
    detail.append(card(p), el("p", `Максимум ${MAX_QUANTITY} единиц каждого товара. Количество можно изменить в корзине.`));
    const table = el("table", undefined, "specs");
    table.append(el("caption", "Характеристики " + p.title));
    for (const [k, v] of [
      ["Категория", categoryNames[p.category]],
      ["Период", "Один учебный месяц"],
      ["Цена", money(p.price)],
      ["Ограничения", "Возможны ошибки, проверяйте ответы."],
    ]) {
      const row = el("tr");
      const th = el("th", k);
      th.scope = "row";
      row.append(th, el("td", v));
      table.append(row);
    }
    const wrap = el("div", undefined, "table-wrapper");
    wrap.tabIndex = 0;
    wrap.append(table);
    detail.append(wrap);
  } else {
    detail.append(el("p", "Товар не найден."));
    const a = el("a", "Вернуться в каталог");
    a.href = "catalog.html";
    detail.append(a);
  }
}
