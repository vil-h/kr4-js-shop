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
    const amount = el("strong", money(p.price * row.qty));
    const input = el("input");
    input.type = "number";
    input.min = 1;
    input.max = MAX_QUANTITY;
    input.value = row.qty;
    input.setAttribute("aria-label", "Количество " + p.title);
    input.addEventListener("change", () => {
      const qty = Number(input.value);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY) {
        input.value = row.qty;
        announce(`Количество — целое число от 1 до ${MAX_QUANTITY}.`);
        return;
      }
      row.qty = qty;
      save();
      input.value = row.qty;
      increase.disabled = row.qty >= MAX_QUANTITY;
      amount.textContent = money(p.price * row.qty);
      renderTotals();
    });
    const quantity = el("div", undefined, "cart-quantity");
    const hint = el("small", `От 1 до ${MAX_QUANTITY}`);
    hint.id = "quantity-hint-" + p.id;
    input.setAttribute("aria-describedby", hint.id);
    const increase = button("+", () => {
      if (row.qty >= MAX_QUANTITY) {
        announce(`Максимум ${MAX_QUANTITY} единиц каждого товара.`);
        return;
      }
      row.qty++;
      save();
      input.value = row.qty;
      increase.disabled = row.qty >= MAX_QUANTITY;
      amount.textContent = money(p.price * row.qty);
      renderTotals();
    });
    increase.disabled = row.qty >= MAX_QUANTITY;
    increase.setAttribute("aria-label", "Увеличить количество " + p.title);
    quantity.append(input, increase, hint);
    box.append(
      el("h2", p.title),
      quantity,
      amount,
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
  renderTotals();
}
function renderTotals() {
  const t = totals();
  const total = document.querySelector("#total");
  total.replaceChildren();
  for (const [label, amount] of [["До скидки", t.subtotal], [discount ? "Скидка (10%)" : "Скидка", t.reduction], ["Итого", t.total]]) {
    total.append(el("dt", label), el("dd", money(amount)));
  }
  document.querySelector("#cancel-promo").disabled = !discount;
  document.querySelector("#checkout").hidden = !cart.length;
}
if (document.querySelector("#cart")) {
  document.querySelector("#quantity-limit").textContent = `Максимум ${MAX_QUANTITY} единиц каждого товара` ;
  if (discount) document.querySelector("#promo-status").textContent = "Скидка 10% применена.";
  renderCart();
  document.querySelector("#clear-cart").addEventListener("click", () => {
    cart = [];
    discount = false;
    document.querySelector("#promo-status").textContent = "";
    document.querySelector("#promo").reset();
    save();
    renderCart();
  });
  document.querySelector("#promo").addEventListener("submit", (e) => {
    e.preventDefault();
    const valid =
      ["NEURO10", "MIREA100"].includes(e.target.elements.code.value.trim().toUpperCase());
    if (valid) discount = true;
    document.querySelector("#promo-status").textContent = valid
      ? "Скидка 10% применена."
      : "Неверный промокод." + (discount ? " Ранее применённая скидка 10% сохранена." : "");
    document.querySelector("#promo-code").setAttribute("aria-invalid", String(!valid));
    save();
    renderCart();
  });
  document.querySelector("#cancel-promo").addEventListener("click", () => {
    discount = false;
    save();
    renderCart();
    document.querySelector("#promo").reset();
    document.querySelector("#promo-code").removeAttribute("aria-invalid");
    document.querySelector("#promo-status").textContent = "Скидка отменена.";
  });
}
