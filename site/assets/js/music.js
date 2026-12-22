import "./shell.js";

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

// An album: a heading, an optional story line, a link to the album on Suno,
// and a player per song from it.
function albumSection(album) {
  if (!/^https:\/\/suno\.com\/[A-Za-z0-9@/_-]+$/.test(album.url)) return null;
  const section = el("section", "album");
  const head = el("header", "album__head");
  head.append(el("h2", "album__title", album.title));
  const link = el("a", "chip", "Album on Suno");
  link.href = album.url;
  link.rel = "noopener";
  link.setAttribute("aria-label", `${album.title}: album on Suno`);
  head.append(link);
  section.append(head);
  if (album.note) section.append(el("p", "album__note", album.note));
  const songs = (album.songs ?? []).map(songCard).filter(Boolean);
  if (songs.length) {
    const grid = el("div", "song-grid");
    grid.append(...songs);
    section.append(grid);
  }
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
      const albums = (data.albums ?? []).map(albumSection).filter(Boolean);
      const singles = (data.songs ?? []).map(songCard).filter(Boolean);
      const parts = [...albums];
      if (singles.length) {
        const section = el("section", "album");
        if (albums.length) section.append(el("h2", "album__title", "Songs"));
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
