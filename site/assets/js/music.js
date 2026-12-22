import "./shell.js?v=0.7.1";

// Builds a player card per song from data/music.json. Each player is a
// suno.com embed in a frame (the only other origin this site allows, on this
// page only), and every card keeps a plain link in case the player won't load.

const SONG_URL = /^https:\/\/suno\.com\/song\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function songCard(song) {
  const match = SONG_URL.exec(song.url);
  if (!match) return null;
  const id = match[1];

  const card = el("article", "song");
  const frame = el("iframe", "song__player");
  frame.src = `https://suno.com/embed/${id}`;
  frame.title = `${song.title}, played on Suno`;
  frame.loading = "lazy";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allow = "autoplay; encrypted-media";
  card.append(frame);

  const body = el("div", "song__body");
  body.append(el("h2", "song__title", song.title));
  if (song.note) body.append(el("p", "song__note", song.note));
  const link = el("a", "chip", "Open on Suno");
  link.href = `https://suno.com/song/${id}`;
  link.rel = "noopener";
  link.setAttribute("aria-label", `${song.title}: open on Suno`);
  body.append(link);
  card.append(body);
  return card;
}

function emptyState(profile) {
  const p = el("p", "notice", "Songs are on their way. For now, listen to everything on ");
  const a = el("a", "", "Suno");
  a.href = profile;
  a.rel = "noopener";
  p.append(a, document.createTextNode("."));
  return p;
}

// An album: a collapsible block with its title, an optional story line, a
// link to the album on Suno, and a player per song. Players load only when
// the album is opened, so a long page stays light.
function albumBlock(album, open) {
  if (!/^https:\/\/suno\.com\/[A-Za-z0-9@/_-]+$/.test(album.url)) return null;
  const details = el("details", "album");
  details.open = open;
  const cover = album.cover && /^assets\/music\/[a-z0-9-]+\.(jpg|png|webp)$/.test(album.cover.src) ? album.cover : null;
  const summary = el("summary", "album__summary");
  if (cover) {
    const thumb = el("img", "album__thumb");
    thumb.src = cover.src;
    thumb.alt = "";
    thumb.width = 48;
    thumb.height = 48;
    thumb.loading = "lazy";
    summary.append(thumb);
  }
  summary.append(el("span", "album__title", album.title));
  const count = (album.songs ?? []).length;
  if (count) summary.append(el("span", "album__count", `${count} songs`));
  details.append(summary);

  const inner = el("div", "album__inner");
  const intro = el("div", "album__intro");
  if (cover) {
    const img = el("img", "album__cover");
    img.src = cover.src;
    img.alt = cover.alt;
    img.width = 360;
    img.height = 360;
    img.loading = "lazy";
    intro.append(img);
  }
  const text = el("div", "album__text");
  if (album.place) text.append(el("p", "album__place", album.place));
  if (album.note) text.append(el("p", "album__note", album.note));
  const link = el("a", "chip", "Album on Suno");
  link.href = album.url;
  link.rel = "noopener";
  link.setAttribute("aria-label", `${album.title}: album on Suno`);
  text.append(link);
  intro.append(text);
  inner.append(intro);
  details.append(inner);

  let built = false;
  const build = () => {
    if (built) return;
    built = true;
    const songs = (album.songs ?? []).map(songCard).filter(Boolean);
    if (songs.length) {
      const grid = el("div", "song-grid");
      grid.append(...songs);
      inner.append(grid);
    }
  };
  if (open) build();
  details.addEventListener("toggle", () => { if (details.open) build(); });
  return details;
}

const HEX = /^#[0-9a-f]{6}$/i;

// A story can carry its own colours (set through the CSSOM, which the CSP
// allows) and an optional banner image of its main character.
function applySeriesTheme(section, theme) {
  if (!theme) return;
  for (const [key, prop] of [["accent", "--s-accent"], ["accent2", "--s-accent-2"], ["surface", "--s-surface"], ["ink", "--s-ink"]]) {
    if (HEX.test(theme[key] ?? "")) section.style.setProperty(prop, theme[key]);
  }
  section.classList.add("series--themed");
}

// A story told across albums, such as AgentX1009.
function seriesSection(series, isFirst) {
  const section = el("section", "series");
  applySeriesTheme(section, series.theme);
  if (series.banner && /^assets\/music\/[a-z0-9-]+\.(jpg|png|webp)$/.test(series.banner.src)) {
    const img = el("img", "series__banner");
    img.src = series.banner.src;
    img.alt = series.banner.alt;
    img.width = 1600;
    img.height = 893;
    section.append(img);
  }
  const title = el("h2", "series__title");
  if (series.theme) title.append(el("span", "series__mark", "\u2605"));
  title.append(document.createTextNode(series.title));
  section.append(title);
  if (series.theme) section.append(el("div", "series__lens"));
  if (series.note) section.append(el("p", "series__note", series.note));
  (series.albums ?? []).forEach((album, i) => {
    const block = albumBlock(album, isFirst && i === 0);
    if (block) section.append(block);
  });
  return section;
}

const grid = document.querySelector("[data-songs]");

if (grid) {
  fetch("data/music.json", { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`Could not load songs (HTTP ${res.status})`);
      return res.json();
    })
    .then((data) => {
      if (data.format !== "cyber-profile.music/1") throw new Error("Songs file is not in the expected format");
      // Older files listed albums without a series; show those as one group.
      const seriesList = data.series ?? (data.albums ? [{ title: "Albums", albums: data.albums }] : []);
      const albums = seriesList.map((series, i) => seriesSection(series, i === 0));
      const singles = (data.songs ?? []).map(songCard).filter(Boolean);
      const parts = [...albums];
      if (singles.length) {
        const section = el("section", "series");
        if (albums.length) section.append(el("h2", "series__title", "Songs"));
        const g = el("div", "song-grid");
        g.append(...singles);
        section.append(g);
        parts.push(section);
      }
      grid.replaceChildren(...(parts.length ? parts : [emptyState(data.profile)]));
    })
    .catch((err) => {
      grid.replaceChildren(el("p", "notice notice--error", `${err.message}.`));
    });
}
