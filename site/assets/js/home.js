import "./shell.js?v=0.10.2";
import { loadProjects, renderCards, renderError } from "./cards.js?v=0.10.2";

const grid = document.querySelector('[data-projects="featured"]');

if (grid) {
  loadProjects()
    .then((projects) => renderCards(grid, projects.filter((p) => p.featured)))
    .catch((err) => renderError(grid, err));
}
