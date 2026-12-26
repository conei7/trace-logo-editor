# Trace Logo Editor

6x6 grid edge editor for tracing logo-style glyphs from a reference font.

## Local

Open `index.html` directly in a browser. No build step is required.

To run the local server:

```powershell
node local-server.mjs
```

Then open `http://127.0.0.1:8787`.

## iPhone Home Screen app

Open `https://trace-logo-editor.pages.dev/` in Safari, choose Share, then Add to Home Screen.
If an Open as Web App switch is shown, leave it enabled. The icon opens Trace Logo
without the browser address bar. Shared loading and saving still require an internet connection.
App icons can be regenerated on Windows with `pwsh -File scripts/build-app-icons.ps1`.

## One-step sharing

Double-click `share.cmd`, or run:

```powershell
.\start-share.ps1
```

This starts the local server, opens a temporary Cloudflare quick tunnel, copies the public `trycloudflare.com` URL to the clipboard, and keeps both processes running until the window is closed or Ctrl+C is pressed.

To stop a background share session later:

```powershell
.\stop-share.ps1
```

## Shared autosave

When the app is opened through `node local-server.mjs` or `share.cmd`, edits are saved in two places:

- Browser local storage for the current device.
- `data/shared-project.json` on the local server.

Open the same Cloudflare quick tunnel URL on a phone and desktop to work on the same shared project. A previous server copy is kept at `data/shared-project.backup.json`.

Saving is per glyph, and parts are merged by id, so two people editing different
characters never overwrite each other. When the app opens it starts from the shared
copy and lays only this device's unsent edits on top; if someone else changed the
same glyph meanwhile, the shared version stays and the local one is one undo away.
A change taken back while its save is still on the way stays taken back.
Failed saves are retried, and an open app picks up other people's changes within
about 30 seconds.

Static file usage and Cloudflare Pages without a write API still fall back to browser local storage and manual JSON export/import.

## AI proposals

Kanji can be drafted by an AI agent and reviewed in the app. Proposals are kept in
`data/proposals.json`, apart from the shared project, and only change a glyph when a
person adopts one. Pending proposals appear as an `AI案` chip and list tab; the review
panel offers adopt-and-finish, adopt-and-edit and reject with a comment. A glyph
adopted for editing stays in the queue until it is marked finished, even if every line
is erased. `AI案に戻す` starts the fix over from the adopted shape, and if the fix does
not work out, `やめて却下` puts back what the glyph held before adoption and rejects
the proposal. While a glyph is being fixed, the panel shows its current shape at the
font's real weight (`いまの形`) next to the adopted AI shape.

While choosing, the real character stands next to every variant at the same size. If the
glyph already has lines, they stand in the row as `いまの形`, and `いまの形で完成` keeps them
and turns the drafts down. A glyph marked finished by hand is no longer offered drafts,
except from a batch whose name starts with `redo`. On a
phone the variants and the note come first, with the canvas below them, and the three
decision buttons stay fixed at the bottom edge, so rejecting is one tap in one place and the
next character appears at once (a second tap within 0.35 seconds is ignored);
tap the `AI案` chip to leave the queue and get the full editor header back. After
adopt-and-finish or reject, `取り消す` under the panel takes the latest decision back, and
pressing it again the one before, as long as nobody has edited that glyph since.
`https://trace-logo-editor.pages.dev/#ai` opens straight on the first waiting character.

Drafts for a finished glyph (batches named `redo…`) open with `いまの形` selected and have
their own three buttons: `案Nに替える` finishes the glyph with the picked draft, `替えて直す`
takes it over for fixing by hand (`もとの形に戻す` brings the finished shape back), and
`いまの形のまま` changes nothing. The reason comes first, next to the finished shapes of the
characters it names in 「」. 墓 and 基 are decided on one screen: each has its own row of
choices, and one tap settles both. `1字ずつ見る` shows them one at a time.

Weak proposals can be put behind the rest (`python tools/glyph_proposals.py later`). They
come up after all the others, counted as `後回し`, and weak variants of a character stay
folded under `ほかの案も見る`. Nothing is deleted.

The glyph list always shows the glyph being edited and scrolls to it when it changes;
when the selected tab would leave it out, it appears there with a dashed border.

Agents follow [docs/ai-glyphs.md](docs/ai-glyphs.md) and use
`python tools/glyph_proposals.py` to study finished glyphs, check a batch and send it
to the review queue. Run the tests with `npm test`.

## Cloudflare Pages

Use `trace-logo-editor` as the project root.

- Build command: none
- Build output directory: `.`

CLI deploy:

```powershell
npm.cmd run build:pages
npx.cmd --yes wrangler@latest pages deploy dist --project-name trace-logo-editor --branch main
```

## Always-on SBC deployment

The production deployment runs independently on the Orange Pi SBC:

- Docker container bound only to `127.0.0.1:8787`
- Dedicated Cloudflare Quick Tunnel user service
- Fixed public URL at `https://trace-logo-editor.pages.dev/`
- Persistent project data in the repository's `data` directory on the SBC

See [OPERATIONS.md](OPERATIONS.md) for deployment, status, and recovery commands.
