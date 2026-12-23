// Loads data/projects.json and builds project cards with DOM calls only
// (never HTML strings), so text from the data file is always shown as text.

const LINK_LABELS = {
  github: "GitHub",
  pypi: "PyPI",
  crates: "crates.io",
  website: "Website",
  demo: "Try it",
  docs: "Docs",
};

const CATEGORY_LABELS = {
  security: "Security",
  systems: "Systems",
  tools: "Tools",
  learning: "Learning",
  writing: "Writing",
  faith: "Faith",
};

export async function loadProjects(url = "data/projects.json") {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load projects (HTTP ${res.status})`);
  const data = await res.json();
  if (data.format !== "cyber-profile.projects/1" || !Array.isArray(data.projects)) {
    throw new Error("Projects file is not in the expected format");
  }
  return data.projects;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function safeUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

const HEX = /^#[0-9a-f]{6}$/i;

// Each project brings its own colours. They are set through the CSSOM
// (allowed by the CSP, unlike style= attributes) and checked first.
function applyTheme(card, theme) {
  if (!theme) return;
  for (const [key, prop] of [["accent", "--p-accent"], ["accent2", "--p-accent-2"], ["surface", "--p-surface"]]) {
    if (HEX.test(theme[key] ?? "")) card.style.setProperty(prop, theme[key]);
  }
  card.classList.add("card--themed");
}

// The card's main destination: the project's own website, or GitHub.
function primaryLink(p) {
  return p.links.find((l) => l.kind === "website") ?? p.links.find((l) => l.kind === "github");
}

export function projectCard(p) {
  const card = el("article", "card");
  card.dataset.category = p.category;
  card.dataset.project = p.id;
  applyTheme(card, p.theme);

  const primary = primaryLink(p);
  const primaryHref = primary && safeUrl(primary.url);

  if (p.image && /^assets\/projects\/[a-z0-9-]+\.(jpg|png|webp|svg)$/.test(p.image.src)) {
    const img = el("img", "card__image");
    img.src = p.image.src;
    img.alt = p.image.alt;
    img.width = 900;
    img.height = 300;
    img.loading = "lazy";
    img.decoding = "async";
    if (primaryHref) {
      const a = el("a", "card__banner");
      a.href = primaryHref;
      a.rel = "noopener";
      a.append(img);
      card.append(a);
    } else {
      const div = el("div", "card__banner");
      div.append(img);
      card.append(div);
    }
  }

  const body = el("div", "card__body");
  const head = el("header", "card__head");
  head.append(el("h3", "card__name", p.name));
  head.append(el("span", "card__badge", CATEGORY_LABELS[p.category] ?? p.category));
  body.append(head);

  body.append(el("p", "card__tagline", p.tagline));
  body.append(el("p", "card__mission", p.mission));

  const meta = el("p", "card__meta");
  meta.append(el("span", "card__lang", p.language));
  if (p.version) meta.append(el("span", "card__version", `v${p.version}`));
  body.append(meta);

  if (primaryHref) {
    const label = primary.kind === "website" ? "Visit the website" : "View on GitHub";
    const visit = el("a", "card__visit", label);
    visit.href = primaryHref;
    visit.rel = "noopener";
    visit.setAttribute("aria-label", `${p.name}: ${label}`);
    body.append(visit);
  }

  const links = el("ul", "card__links");
  links.setAttribute("aria-label", `${p.name} links`);
  for (const link of p.links) {
    if (link === primary) continue;
    const href = safeUrl(link.url);
    if (!href) continue;
    const name = LINK_LABELS[link.kind] ?? link.kind;
    const a = el("a", `chip chip--${link.kind}`, name);
    a.href = href;
    a.rel = "noopener";
    a.setAttribute("aria-label", `${p.name}: ${name}`);
    const li = el("li");
    li.append(a);
    links.append(li);
  }
  if (links.children.length) body.append(links);
  card.append(body);
  return card;
}

export function renderCards(container, projects) {
  container.replaceChildren(...projects.map(projectCard));
}

export function renderError(container, err) {
  const p = el("p", "notice notice--error", `${err.message}. The code for every project is on `);
  const a = el("a", "", "GitHub");
  a.href = "https://github.com/EthicSyber";
  p.append(a, document.createTextNode("."));
  container.replaceChildren(p);
}

export { CATEGORY_LABELS };
