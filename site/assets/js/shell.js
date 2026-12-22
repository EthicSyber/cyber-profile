// Shared page behaviour: the small-screen menu toggle.
// Every page loads this module, directly or through its page module.

const SMALL = window.matchMedia("(max-width: 720px)");

export function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const apply = () => {
    if (SMALL.matches) {
      toggle.hidden = false;
      const open = toggle.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("is-open", open);
    } else {
      toggle.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    }
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      toggle.focus();
    }
  });

  SMALL.addEventListener("change", apply);
  apply();
}

initNav();
