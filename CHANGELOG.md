# Changelog

## [Unreleased]

## [0.12.0] - 2026-12-25

### Added

- A card for brightkiln, my game and media crafting engine in Rust (reachable from Rust, C and Python), in its own flame blue and ember orange with its kiln banner. It links the website and GitHub; it has no PyPI package or separate docs page yet.
- Card versions refreshed: sparkquill 1.25.51, hearthglyph 0.17.0, Aleftav 0.1.7.

### Fixed

- The automatic version lookup skips a changelog heading marked "unreleased", so brightkiln shows its released 0.36.0, not the 0.36.1 still in progress.

## [0.11.0] - 2026-12-23

### Added

- A card for Aleftav, my Bible project: the whole Bible in Hebrew, Aramaic and Greek beside the BSB, KJV and YLT. It wears Aleftav's own gold and tekhelet blue on night blue with its menorah banner, and links the website, docs, PyPI and GitHub. Its version updates itself from PyPI like the others.
- A Faith filter on Projects, and a Docs link type for cards.

## [0.10.2] - 2026-12-23

### Added

- A Collapse button on each album's player shrinks the album to a mini player: the song title, Previous, Next, where you are ("2 of 10") and a small Suno player with its own play button. The song keeps playing while collapsed. Expand brings back the cover, story and song list.

## [0.10.1] - 2026-12-23

### Fixed

- Only one album plays at a time. Pressing play in one album's player, or using its Previous, Next or song list, stops any other album. Closing an album stops its song. A stopped album keeps its place in its track list.

## [0.10.0] - 2026-12-23

### Changed

- Each album now has one player instead of a list of players. Previous and Next step through that album's songs only, the bar shows where you are (such as "3 of 10"), and the song list underneath jumps straight to any song. The current song is highlighted, with its own "Open on Suno" link.
- Suno's embedded player doesn't tell the page when a song ends, so the player can't move to the next song by itself. Press play on each new song.

## [0.9.3] - 2026-12-23

### Changed

- The AgentX1009 banner is now the full 30-second loop: the start clip, then the end clip, then back to the start. The end clip runs whole and flows straight back into the start. The only edit is six frames (a quarter of a second) cut from the end of the start clip, where it jumped to a wide shot before the end clip picks up the close-up. It's muted and 2.6 MB.
- New file names (`agentx1009-loop.*`); the 0.9.2 video and still are removed.

## [0.9.2] - 2026-12-23

### Changed

- A better AgentX1009 banner video: the red-star panel glitches out, the camera moves in as her watch projects the hologram eyes, then it loops back to the start. The quick cut to a wide shot in the last third of a second is trimmed, and the close-up fades back into the opening, so the loop has no jump. It's muted and 1.3 MB, down from 18 MB.
- New file names (`agentx1009-banner.*`) so browsers can't show the old video from their cache. The 0.9.1 video and still are removed.

## [0.9.1] - 2026-12-23

### Changed

- AgentX1009's banner is now my own video in place of the built-in animation: the red-star panel flickers in, her watch projects the hologram eyes, and it pulls back to her. It plays muted on a seamless loop (the end fades into the start), at 1.3 MB instead of 17 MB.
- A Pause button on the banner stops the video. Visitors with reduced motion turned on get a still picture and the video isn't downloaded at all.

### Removed

- The 0.9.0 animation layers (panel, base and eye pictures).

## [0.9.0] - 2026-12-23

### Added

- AgentX1009's banner moves. Her red-star ID panel builds itself in like a digital transmission, with a scan line and a flicker, and then glitches now and then. Her watching eyes no longer cluster beside her: six of them glow, blink and fade at their own pace across the dark between the panel and her. She herself is unchanged.
- Visitors who turn on reduced motion get a still picture with the panel and eyes in place. A check makes sure a moving banner always has that still version.
- Series banners can carry `motion` layers in `music.json`: a base picture, a panel that builds in, and eye positions as percentages.

## [0.8.0] - 2026-12-23

### Added

- Project card versions update themselves. Each time the site publishes, on every push and once a day, it looks up each project's latest version: PyPI first, then crates.io, then the first version in the repo's `CHANGELOG.md`. If a lookup fails, the card keeps its last version and the site still publishes. Visitors' browsers still contact no other sites.
- Checks for the version lookup that run offline, including a failed lookup.

### Changed

- sparkquill shows v1.19.42 and hearthglyph v0.15.0, their current releases on PyPI.

## [0.7.8] - 2026-12-23

### Changed

- The GitHub item in the menu shows only its icon on wide screens. Screen readers still hear "GitHub", and hovering shows it too. In the folded phone menu the name shows beside the icon.

## [0.7.7] - 2026-12-22

### Added

- A card on Projects for my author site, The Raven and the Dove, in the books' own black, white and grey, with a banner of the raven, the dove and both covers. It links the website and its GitHub repo. A new Writing filter holds it.
- A lyrics credit on the Music page: I write the lyrics, including every AgentX1009 song.

### Changed

- `LICENSE` and the README name the song lyrics as written by me.
- A project's `version` is now optional, since the books' site has none.

## [0.7.6] - 2026-12-22

### Changed

- `LICENSE` and the README now claim my songs and recordings on Suno, made on a paid plan, to the fullest extent the law allows. Only Suno's player, service and trademarks are left to Suno.

## [0.7.5] - 2026-12-22

### Added

- A Books item in the menu on every page, with a book icon, that opens my books' site.

### Changed

- The menu folds into the Menu button on screens up to 900px wide (was 720px), so the longer menu never crowds the header. A check keeps the stylesheet and script folding at the same width.

## [0.7.4] - 2026-12-22

### Added

- A `LICENSE` file that reserves all rights and grants no license. Nobody may copy, change, share, sell or train AI on the code, story, AgentX1009 characters, lyrics, art or book text without written permission. The README points to it.

## [0.7.3] - 2026-12-22

### Added

- My copyright in every page footer: © 2026 Christopher Aaron Moore. All rights reserved. A check makes sure every page keeps it.
- A Copyright section in the README. All rights are reserved on the code, design, story, lyrics, art and book text.

### Changed

- The README, ROADMAP and CLAUDE.md now describe the site as it is: the Music page, AgentX1009, and the books' site.

## [0.7.2] - 2026-12-22

### Added

- Links to the books' site, The Raven and the Dove, from Legacy and My Story.

## [0.7.1] - 2026-12-22

### Added

- A banner of AgentX1009 across the top of her story on the Music page.

### Changed

- Her story now goes by her callsign, AgentX1009, instead of "Agent X 1". Album titles on Suno stay as they are.

## [0.7.0] - 2026-12-22

### Added

- Agent X 1 has her own look on the Music page: black like her combat gear, white like her trench coat, a red star by her name, and orange-to-red plasma glow on borders, lines and buttons, like her smart glasses and pistol. The rest of the site stays blue and black.
- Stories in `music.json` can carry a `theme` (checked for contrast) and an optional `banner` picture.

## [0.6.3] - 2026-12-22

### Changed

- Agent X 1 albums are in story order: The Water Kingdom, Eagle Fire, then Blacksite Shadows, each with a line that places it in her story.

## [0.6.2] - 2026-12-22

### Fixed

- Music players could be missing after an update, because a browser kept the old script with the new song list. Every script and stylesheet link now carries the release version (`?v=0.6.2`), so each release loads fresh files. A test checks that the version matches this changelog.

## [0.6.1] - 2026-12-22

### Changed

- Music is grouped by story. Agent X 1 holds three albums, one per mission: Eagle Fire, The Water Kingdom and Blacksite Shadows.
- Albums open and close. The first one starts open, and an album's players load only when it is opened.

### Added

- AX1: The Water Kingdom, with 10 songs.
- Cover art for all three Agent X 1 albums, in `site/assets/music/`.

## [0.5.0] - 2026-12-22

### Added

- Music page, in the menu after My Story: my two Suno albums, AX1: Eagle Fire and AX1: Blacksite Shadows, with a player for each song and links to the albums and my Suno profile. Songs and albums live in `site/data/music.json`.
- Tests for the music file, and a check that only the Music page builds players.

### Changed

- The Music page may embed players from suno.com (`frame-src https://suno.com`). It is the only exception to loading nothing from other sites.

## [0.4.1] - 2026-12-22

### Changed

- The hard years run from 2013 to 2022, and end as a new chapter begins.
- New wording for the Faith chapter.
- Growing up and Faith are one short chapter.
- My Story closes with Chapter 4, Still writing: my projects today and my music on Suno.
- Content on Legacy: my music on Suno as Coffee-Cipher, linked to my Suno profile.
- Both IT and Networking degrees name DeVry University.
- The Raven and the Dove (2020) and The Raven and the Dove 2 (2024) have descriptions on Legacy and mentions in My Story.
- Shorter, more private Looking back chapters: the same themes and lessons, with less personal detail.

## [0.3.1] - 2026-12-22

### Fixed

- My Story and Legacy no longer say I earned two certifications in 2020: I didn't pass those exams then, but I earned my associate and bachelor's degrees in IT and Networking.

### Added

- Associate degree in IT and Networking under Education.

## [0.3.0] - 2026-12-22

### Changed

- My Story opens in 2019 with the start of my career in technology, then looks back at growing up, faith and the hard years.

### Added

- The Raven and the Dove 2 under Writing.

## [0.2.4] - 2026-12-22

### Added

- Certifications: SecurityX, Security+, CEH, CHFI and PCAP.
- Education: master's from Western Governors University and bachelor's from DeVry University.

## [0.2.3] - 2026-12-22

### Changed

- Career timeline names each sector: federal civilian, federal contracting, and education.

## [0.2.1] - 2026-12-22

### Changed

- Career and story describe the kind of work and the industry instead of naming employers.
- Career timeline has exact dates, and my current role as a Cyber Infrastructure Specialist.

## [0.2.0] - 2026-12-22

### Added

- My Story in four chapters, in my own words: growing up, faith, the hard years, and into technology.
- Professional Legacy: a career timeline from 2019 to today, education, and my book of poems, The Raven and the Dove.

## [0.1.2] - 2026-12-22

### Changed

- cindertrace's card now opens its new website, and links to its in-browser lab terminal ("Try it").

## [0.1.1] - 2026-12-21

### Changed

- Project cards now wear each project's own theme: its banner across the top, and its accent colours on the border, tagline, badge and buttons (cindertrace blue flame, embercell ember orange, sparkquill neon cyan and magenta, hearthglyph Kindle orange).
- Each card has a clear "Visit the website" button that opens the project's GitHub Pages site (or GitHub when there is no site), and the banner links there too.

### Added

- `image` and `theme` fields in `projects.json`, with banners in `site/assets/projects/`.
- Tests for the new fields, and a WCAG AA contrast check on every project theme.

## [0.1.0] - 2026-12-21

### Added

- First version of the site: Home, Projects, My Story and Professional Legacy pages, and a 404 page.
- Cyber blue and black theme with a small-screen menu.
- Project cards for cindertrace, embercell, sparkquill and hearthglyph, built from `site/data/projects.json`, with a filter on the Projects page.
- Site checks (`python3 -m unittest`): one menu on every page, strict CSP, no inline scripts or styles, local links resolve, assets load only from this site, and the projects file is valid.
- GitHub Actions: CI on branches and pull requests, and deploy to GitHub Pages from `main`.
