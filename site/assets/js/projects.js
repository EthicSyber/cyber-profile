import "./shell.js?v=0.10.1";
import { CATEGORY_LABELS, loadProjects, renderCards, renderError } from "./cards.js?v=0.10.1";

const grid = document.querySelector('[data-projects="all"]');
const filters = document.querySelector("[data-filters]");

function buildFilters(projects) {
  const used = [...new Set(projects.map((p) => p.category))];
  const options = [["all", "All"], ...used.map((c) => [c, CATEGORY_LABELS[c] ?? c])];
  const buttons = options.map(([value, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter";
    b.textContent = label;
    b.setAttribute("aria-pressed", String(value === "all"));
    b.addEventListener("click", () => {
      for (const other of buttons) other.setAttribute("aria-pressed", String(other === b));
      renderCards(grid, value === "all" ? projects : projects.filter((p) => p.category === value));
    });
    return b;
  });
  filters.replaceChildren(...buttons);
  filters.hidden = false;
}

if (grid) {
  loadProjects()
    .then((projects) => {
      renderCards(grid, projects);
      if (filters) buildFilters(projects);
    })
    .catch((err) => renderError(grid, err));
}
