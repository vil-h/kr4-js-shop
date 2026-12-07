const modal = document.querySelector("dialog");
document
  .querySelectorAll("[data-open-dialog]")
  .forEach((b) => b.addEventListener("click", () => modal?.showModal()));
