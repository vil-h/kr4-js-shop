function totals() {
  const subtotal = cart.reduce(
    (s, x) => s + findProduct(x.id).price * x.qty,
    0,
  );
  const reduction = discount ? Math.round(subtotal * 0.1) : 0;
  return { subtotal, reduction, total: subtotal - reduction };
}
function renderCart() {
  const root = document.querySelector("#cart");
  if (!root) return;
  root.replaceChildren();
  for (const row of cart) {
    const p = findProduct(row.id);
    const box = el("section", undefined, "cart-row");
    const input = el("input");
    input.type = "number";
    input.min = 1;
    input.max = 99;
    input.value = row.qty;
    input.setAttribute("aria-label", "Количество " + p.title);
    input.addEventListener("change", () => {
      const qty = Number(input.value);
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
        input.value = row.qty;
        announce("Количество — целое число от 1 до 99.");
        return;
      }
      row.qty = qty;
      save();
      renderCart();
    });
    box.append(
      el("h2", p.title),
      input,
      el("strong", money(p.price * row.qty)),
      button("Удалить " + p.title, () => {
        cart = cart.filter((x) => x.id !== row.id);
        save();
        renderCart();
      }),
    );
    root.append(box);
  }
  if (!cart.length)
    root.append(el("p", "Корзина пуста. Выберите товары в каталоге."));
  const t = totals();
  document.querySelector("#total").textContent =
    `До скидки: ${money(t.subtotal)}. Скидка: ${money(t.reduction)}. Итого: ${money(t.total)}.`;
  document.querySelector("#checkout").hidden = !cart.length;
}
if (document.querySelector("#cart")) {
  renderCart();
  document.querySelector("#clear-cart").addEventListener("click", () => {
    cart = [];
    discount = false;
    save();
    renderCart();
  });
  document.querySelector("#promo").addEventListener("submit", (e) => {
    e.preventDefault();
    const valid =
      e.target.elements.code.value.trim().toUpperCase() === "NEURO10";
    if (valid) discount = true;
    document.querySelector("#promo-status").textContent = valid
      ? "Скидка 10% применена."
      : "Неверный промокод.";
    save();
    renderCart();
  });
  document.querySelector("#cancel-promo").addEventListener("click", () => {
    discount = false;
    save();
    renderCart();
    document.querySelector("#promo-status").textContent = "Скидка отменена.";
  });
}
