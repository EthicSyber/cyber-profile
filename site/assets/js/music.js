import "./shell.js?v=0.11.0";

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

const MUSIC_IMG = /^assets\/music\/[a-z0-9-]+\.(jpg|png|webp)$/;
const MUSIC_VIDEO = /^assets\/music\/[a-z0-9-]+\.mp4$/;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");

// A series banner: a still picture, plus an optional muted, looping video on
// top. The still carries the alt text and is what reduced-motion visitors get
// (the video isn't even downloaded for them). A button pauses the video.
function seriesBanner(banner) {
  const wrap = el("div", "series__banner");
  const still = el("img", "series__banner-still");
  still.src = banner.src;
  still.alt = banner.alt;
  still.width = 1280;
  still.height = 732;
  wrap.append(still);

  if (!MUSIC_VIDEO.test(banner.video ?? "") || REDUCED_MOTION.matches) return wrap;

  const video = el("video", "series__banner-video");
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = "auto";
  video.poster = banner.src;
  video.setAttribute("aria-hidden", "true");
  video.src = banner.video;
  video.addEventListener("playing", () => wrap.classList.add("is-playing"));

  const toggle = el("button", "series__banner-toggle", "Pause");
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Pause the banner animation");
  toggle.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
      toggle.textContent = "Pause";
      toggle.setAttribute("aria-label", "Pause the banner animation");
    } else {
      video.pause();
      toggle.textContent = "Play";
      toggle.setAttribute("aria-label", "Play the banner animation");
    }
  });

  // If the visitor turns on reduced motion while here, stop and show the still.
  REDUCED_MOTION.addEventListener("change", () => {
    if (REDUCED_MOTION.matches) {
      video.pause();
      video.remove();
      toggle.remove();
      wrap.classList.remove("is-playing");
    }
  });

  wrap.append(video, toggle);
  video.play().catch(() => {});
  return wrap;
}

// Only one Suno player plays at a time. Suno's frame takes no commands, so a
// player is stopped by swapping its frame for a fresh copy of the same song.
// A press of play inside a frame isn't visible to the page, but focus moving
// into the frame is: the page loses focus and document.activeElement becomes
// that frame. Using a player's own buttons counts too.
const players = new Set();
let activePlayer = null;

function resetFrame(frame) {
  const fresh = frame.cloneNode(false);
  frame.replaceWith(fresh);
  return fresh;
}

function activate(player) {
  if (activePlayer === player) return;
  for (const other of players) if (other !== player) other.stop();
  activePlayer = player;
}

function playerForFrame(frame) {
  for (const player of players) if (player.frame() === frame) return player;
  return null;
}

// Focus can hop from one frame straight into another without the page
// getting focus back, so watch activeElement while the page is blurred.
let watching = 0;
function watchFrames() {
  const check = () => {
    const player = playerForFrame(document.activeElement);
    if (player) activate(player);
  };
  check();
  clearInterval(watching);
  watching = setInterval(() => {
    if (document.hasFocus()) { clearInterval(watching); return; }
    check();
  }, 300);
}
window.addEventListener("blur", () => setTimeout(watchFrames, 0));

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
  let current = frame;
  const player = {
    frame: () => current,
    stop() { if (activePlayer === player) activePlayer = null; current = resetFrame(current); },
  };
  players.add(player);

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

// One player per album that steps through only that album's songs: previous
// and next stay inside the album, and the track list jumps straight to a song.
// Suno's embedded player doesn't tell the page when a song ends, so it can't
// move on by itself, and a visitor presses play on each new song.
function albumPlayer(album) {
  const songs = (album.songs ?? [])
    .map((song) => ({ song, match: SONG_URL.exec(song.url) }))
    .filter((s) => s.match)
    .map(({ song, match }) => ({ ...song, id: match[1] }));
  if (!songs.length) return null;

  const box = el("div", "album-player");
  const bar = el("div", "album-player__bar");
  const prev = el("button", "album-player__step", "\u2039 Previous");
  prev.type = "button";
  const count = el("span", "album-player__count");
  const next = el("button", "album-player__step", "Next \u203a");
  next.type = "button";
  bar.append(prev, count, next);

  const now = el("div", "album-player__now");
  now.setAttribute("aria-live", "polite");
  const title = el("h3", "album-player__title");
  const note = el("p", "album-player__note");
  now.append(title, note);

  // Collapse shrinks the album to a mini player: the song title, Previous,
  // Next and a small Suno player (its play button still works). The frame
  // stays where it is, so a song that's playing keeps playing.
  const head = el("div", "album-player__head");
  const size = el("button", "album-player__size", "Collapse");
  size.type = "button";
  size.setAttribute("aria-expanded", "true");
  size.addEventListener("click", () => {
    const album = box.closest(".album");
    const compact = !album.classList.contains("album--compact");
    album.classList.toggle("album--compact", compact);
    size.textContent = compact ? "Expand" : "Collapse";
    size.setAttribute("aria-expanded", String(!compact));
  });
  head.append(now, size);

  const frame = el("iframe", "song__player album-player__frame");
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allow = "autoplay; encrypted-media";

  const open = el("a", "chip", "Open on Suno");
  open.rel = "noopener";

  const list = el("ol", "album-player__list");
  const items = songs.map((song, i) => {
    const li = el("li");
    const pick = el("button", "album-player__pick");
    pick.type = "button";
    pick.append(el("span", "album-player__num", String(i + 1).padStart(2, "0")), el("span", "", song.title));
    pick.addEventListener("click", () => show(i, true));
    li.append(pick);
    list.append(li);
    return pick;
  });

  let current = -1;
  let liveFrame = frame;
  const player = {
    frame: () => liveFrame,
    // Stopping keeps the album's place: the same song is reloaded, paused.
    stop() { if (activePlayer === player) activePlayer = null; liveFrame = resetFrame(liveFrame); },
  };
  players.add(player);
  box.stopPlayer = () => player.stop();

  function show(i, byVisitor = false) {
    if (i < 0 || i >= songs.length || i === current) return;
    if (byVisitor) activate(player);
    current = i;
    const song = songs[i];
    count.textContent = `${i + 1} of ${songs.length}`;
    title.textContent = song.title;
    note.textContent = song.note ?? "";
    note.hidden = !song.note;
    liveFrame.src = `https://suno.com/embed/${song.id}`;
    liveFrame.title = `${song.title}, played on Suno`;
    open.href = `https://suno.com/song/${song.id}`;
    open.setAttribute("aria-label", `${song.title}: open on Suno`);
    prev.disabled = i === 0;
    next.disabled = i === songs.length - 1;
    items.forEach((b, k) => {
      if (k === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }
  prev.addEventListener("click", () => show(current - 1, true));
  next.addEventListener("click", () => show(current + 1, true));

  const listHead = el("p", "album-player__list-head", "Songs in this album");
  box.append(head, bar, frame, open, listHead, list);
  show(0);
  return box;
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
// link to the album on Suno, and one player for its songs. The player loads
// only when the album is opened, so a long page stays light.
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
  let player = null;
  const build = () => {
    if (built) return;
    built = true;
    player = albumPlayer(album);
    if (player) inner.append(player);
  };
  if (open) build();
  details.addEventListener("toggle", () => {
    if (details.open) build();
    else if (player) player.stopPlayer();
  });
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
  if (series.banner && MUSIC_IMG.test(series.banner.src)) {
    section.append(seriesBanner(series.banner));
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
