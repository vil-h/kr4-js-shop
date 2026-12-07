const order = document.querySelector(".order-form");
if (order) {
  order.noValidate = true;
  const select = order.querySelector("select");
  select.replaceChildren();
  const empty = el("option", "Выберите товар");
  empty.value = "";
  select.append(empty);
  products
    .filter((p) => p.isAvailable)
    .forEach((p) => {
      const o = el("option", p.title + " — " + money(p.price));
      o.value = p.id;
      select.append(o);
    });
  let fromCart = cart.length > 0;
  const summary = el("p");
  order.prepend(summary);
  if (fromCart) {
    select.required = false;
    select.disabled = true;
    const t = totals();
    summary.append(
      el(
        "span",
        "Товары: " +
          cart.map((x) => findProduct(x.id).title + " × " + x.qty).join(", ") +
          ". Итого: " +
          money(t.total),
      ),
    );
  }
  order.addEventListener("submit", (e) => {
    e.preventDefault();
    order.querySelectorAll(".field-error").forEach((x) => x.remove());
    let first = null;
    for (const input of order.querySelectorAll("input,select,textarea")) {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
      if (input.id === "phone")
        input.setAttribute("aria-describedby", "phone-hint");
      if (
        !input.disabled &&
        (!input.checkValidity() ||
          (input.name === "customer" && input.value.trim().length < 2) ||
          (input.name === "phone" && !/^\+?[0-9 ()-]+$/.test(input.value)) ||
          (input.name === "phone" &&
            (input.value.replace(/\D/g, "").length < 10 ||
              input.value.replace(/\D/g, "").length > 15)))
      ) {
        const error = el(
          "p",
          input.validationMessage || "Введите не менее двух символов.",
          "field-error",
        );
        error.id = input.id + "-error";
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", error.id);
        input.after(error);
        first ??= input;
      }
    }
    if (first) {
      first.focus();
      return;
    }
    const chosen = fromCart
      ? cart.map((x) => findProduct(x.id).title + " × " + x.qty).join(", ")
      : findProduct(select.value)?.isAvailable
        ? findProduct(select.value).title
        : "";
    if (!chosen) {
      announce("Выберите доступный товар.");
      return;
    }
    const message = modal?.querySelector("p");
    if (message)
      message.textContent =
        "Учебная заявка подготовлена: " + chosen + ". Данные не отправлены.";
    order.reset();
    if (fromCart) {
      fromCart = false;
      summary.textContent = "";
      cart = [];
      discount = false;
      save();
      select.disabled = false;
      select.required = true;
    }
    modal?.showModal();
  });
}
const contact = document.querySelector(".contact-form");
if (contact)
  contact.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!contact.reportValidity()) return;
    contact.querySelector("[role=status]").hidden = false;
    contact.reset();
  });
