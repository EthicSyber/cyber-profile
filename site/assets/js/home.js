import "./shell.js?v=0.6.2";
import { loadProjects, renderCards, renderError } from "./cards.js?v=0.6.2";

const grid = document.querySelector('[data-projects="featured"]');

if (grid) {
  loadProjects()
    .then((projects) => renderCards(grid, projects.filter((p) => p.featured)))
    .catch((err) => renderError(grid, err));
}
