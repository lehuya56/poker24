<p align="center">
  <img src="src/img/logo24.png" alt="Poker 24 logo" width="120" />
</p>

<h1 align="center">Poker 24</h1>

<p align="center"><strong>by iCoolPON</strong></p>

<p align="center">
  A fast, friendly math card game: use four cards and the four basic
  operations to make <strong>24</strong>.
</p>

<p align="center">
  <a href="https://poker24.icoolpon.com/"><strong>▶ Play Poker 24</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/desktop.jpg" alt="Poker 24 on desktop" width="720" />
</p>

<p align="center">
  <img src="docs/screenshots/mobile-portrait.jpg" alt="Poker 24 on a phone in portrait" width="240" />
  <img src="docs/screenshots/mobile-landscape.jpg" alt="Poker 24 on a phone in landscape" width="480" />
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-the-game-works">How it works</a> ·
  <a href="#deploy-it-online">Deploy</a> ·
  <a href="PLAYER_GUIDE.md">Player guide</a>
</p>

---

## What is this?

Poker 24 deals four number cards. Combine **all four** with `+`, `−`, `×`, `÷`
(and parentheses if you need them) to reach exactly **24**. Every hand in the
bundled dataset has at least one solution.

The game is a vanilla-JavaScript web app built with **Vite**. It runs in any
modern browser, installs as a PWA, and can still be packaged as an Android/iOS
app with the legacy Cordova setup.

Poker 24 is a free game by [iCoolPON](https://icoolpon.com/), a local deals and
yard-sale platform. The player guide includes a grown-up section with UTM-tagged
links to find deals or list a business.

### Player-facing features

- One-tap card and operator input; nested parentheses supported.
- Live timer, solved counter, streak and personal best (stored locally).
- **📄 Player guide** in the top-right corner, also reachable with `?`.
- Sound toggle (`🔊`/`🔇`, remembered between visits).
- Keyboard play: `1–4`, `+ − * /`, `Enter`, `Backspace`, `N`, `M`.
- Responsive layout for phones, tablets and desktops.
- Instant answer checking, a "reveal solution" button, and auto-dealt next hand.
- Idle demo mode: after inactivity it shows worked example hands; any tap or key
  returns to the start screen.
- **Install App** panel with step-by-step PWA instructions and a QR code for the
  current page.
- Share your result after a win via the native share sheet or clipboard.
- Installable PWA with offline play, app icons and theme colour.

## Quick start

**Requirements:** Node.js 18+ (Node 20 LTS recommended) and npm.

```bash
# from the repository root
npm install --ignore-scripts   # --ignore-scripts avoids legacy Cordova native builds
npm run dev                    # http://localhost:5173
```

The dev server supports hot reloading.

### Scripts

| Script            | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server at `http://localhost:5173`. |
| `npm run build`   | Production build into `www/`.                         |
| `npm run preview` | Serve the production build locally.                   |

> **Why `--ignore-scripts`?** Some old Cordova dependencies try to compile
> native Android/iOS tooling on install. The web game does not need them.

## Project structure

```text
poke24/
├─ src/
│  ├─ index.html            # Game shell, top bar and player-guide modal
│  ├─ js/
│  │  ├─ index.js           # Game logic: dealing, input, evaluation, UI
│  │  ├─ analytics.js       # Optional, privacy-friendly Umami analytics
│  │  ├─ solutions.json     # 1467 hands + one solution per hand
│  │  ├─ database.js        # Optional Firebase helper (not loaded by default)
│  │  └─ mathjs.js          # Legacy duplicate of the game logic (unused)
│  ├─ css/
│  │  ├─ index.css          # Cordova base styles
│  │  ├─ mathStyle.css      # Board/layout styles
│  │  ├─ index1.css         # animate.css animations
│  │  └─ app.css            # New UI: toolbar, guide modal, responsive fixes
│  ├─ img/                  # Card faces, buttons, backgrounds
│  ├─ audio/                # Click, shuffle and win sounds
│  └─ public/
│     ├─ manifest.webmanifest
│     ├─ robots.txt
│     ├─ sw.js              # Offline cache / installable PWA
│     └─ icons/             # PWA icons (192px, 512px)
├─ vite.config.js           # root: src, base: ./, build → ../www
├─ package.json
└─ www/                     # build output (generated, Cordova publishes this)
```

## How the game works

### Hands and solutions

`solutions.json` contains two parallel arrays:

```json
{
  "findOut": {
    "numberArray": [[1, 1, 9, 13], ...],
    "equitionArray": ["1+1+9+13=24", ...]
  }
}
```

`findOut` sorts each hand so it can look up the matching solution for any card
order (`robertKnow`). A hand is dealt by picking a random index and creating four
card objects (`cardDealed`).

### Player input

- `nmbrSelect(i)` flips card `i` and appends its value to the expression.
- `inputColect(token)` appends numbers, operators or parentheses.
- `priorUsed()` opens a parenthesis group, or closes it once a number (or
  another group) is complete. Nested groups are supported.
- `inputRemove()` resets the current expression and turns all cards back over.
- `start()` resets the round, starts the timer and deals after ~1 second.
- `instruction()` reveals a solution. Revealing resets the streak.

When idle, the expression box shows `▶ START Game`. Clicking it (or pressing
`Enter`) calls `start()`, so the prompt itself is a start button.

The live expression is kept in `equitionElement`. A parallel `displayTokens`
array preserves exactly what the player typed so the input box always shows the
full expression.

### Answer checking

Pressing `=` calls `checkAnswer()`:

1. `evaluateTokens()` parses the token list with a small recursive-descent parser
   (standard precedence, parentheses, decimals from division).
2. If fewer than four cards have been used, a valid calculation becomes an
   intermediate **step**: its result replaces the expression, is stored in
   `stepHistory`, and can be combined with the remaining cards. This lets a
   player evaluate `12 ÷ 2 = 6`, then `6 − 4 = 2`, then `2 × 12 = 24` without
   parentheses.
3. The answer is correct only when **every card was used** (`flag2 === 4`) and
   the value is **exactly 24** (within floating-point tolerance).
4. A correct answer calls `uGotIt()`, which stops the clock, updates local
   stats, celebrates, and deals the next hand after 2.6 s.

A revealed solution marks the round as "revealed", so entering 24 afterwards is
acknowledged but does not count as a solve.

### Persistence

`localStorage` keys:

| Key             | Contents                                        |
| --------------- | ----------------------------------------------- |
| `poker24.stats` | `{ games, solved, streak, best }`               |
| `poker24.muted` | `"1"` when sound is muted, `"0"` otherwise      |

Stats never leave the device.

### Idle demo mode

`scheduleIdleAttract()` starts a demo 10 seconds after load and again after 90
seconds without input while a hand is active (3× the original 30-second wait,
so a player has more time to think). While active, `showDemoHand()` flips four random cards and
prints a valid solution every 30 seconds. Activity is detected by
`noteActivity()` (capture-phase `pointerdown`/`keydown` listeners); the first
interaction stops the demo and returns to the start screen. A demo never starts
while the player has a partial expression in progress.

### Install panel and QR code

The **Install App** button opens step-by-step PWA instructions. The QR code is
generated in the browser with `qrcode-generator` from the current page URL
(`renderQr()` in `src/js/index.js`), so no QR service or network request is
needed. On `localhost` the panel shows a reminder that the code points to a
local address; deploy the site (or use a LAN address) to scan it from a phone.

### Analytics (optional, privacy-friendly)

The game ships with an Umami Cloud integration in `src/js/analytics.js`. It is
enabled for the public GitHub Pages site (the Website ID is stored in that
file) and stays disabled on `localhost` or if the ID is empty. To point it at a
different Umami site:

1. Create a free site at <https://cloud.umami.is>.
2. Add the domain `lehuya56.github.io`.
3. Copy the Website ID into `WEBSITE_ID` in `src/js/analytics.js`.
4. Commit and push; the Pages workflow deploys it.

Tracked events: `hand_started` (with `auto`), `hand_solved` (seconds, streak),
`solution_revealed`, `guide_opened`, `install_guide_opened`,
`install_prompt_available`, `install_now_clicked`, `app_installed`,
`sound_toggled`, and `outbound_icoolpon` (about/deals/merchant CTA). Umami also
records the automatic page view.

The tracker is cookieless, does not run on `localhost`, respects Do Not Track and
Global Privacy Control, and never sends names, emails or advertising IDs. The
Website ID is public and safe to commit.

## Customising

- **Card art:** card images are `src/img/{suit}{value}.png`, e.g. `heart7.png`,
  `spade13.png`. Suits are `dimond`, `spade`, `heart`, `club` (legacy spelling).
- **Hands:** edit `solutions.json`. Keep `numberArray` and `equitionArray` the
  same length; each entry needs four numbers and one valid solution.
- **Colours/UI:** `src/css/app.css` holds the new toolbar, guide modal and
  responsive rules. The guide content itself lives in `src/index.html`
  (`#guideModal`).
- **Sound:** replace files in `src/audio/`; every playback goes through
  `playSound()` in `src/js/index.js`.

## Deploy it online

The build is fully static and uses a **relative base path**, so it can be hosted
at a domain root or in a sub-folder (e.g. GitHub Pages project sites).

```bash
npm run build
# upload the generated www/ folder, or use one of the setups below
```

### Vercel

Import the repository. `vercel.json` already sets:

- install command: `npm install --ignore-scripts`
- build command: `npm run build`
- output directory: `www`

### Netlify

Import the repository. `netlify.toml` already sets the build command, publish
directory and `NPM_FLAGS=--ignore-scripts`.

### GitHub Pages

`.github/workflows/deploy-pages.yml` builds and publishes the game whenever you
push to your default branch (`master` in this repository, `main` also works).
It can enable GitHub Pages automatically; if not, open **Settings → Pages** and
choose **GitHub Actions** as the source. The relative base means it works at
`https://<user>.github.io/<repo>/`.

### Custom domain (poker24.icoolpon.com)

The game is live at **https://poker24.icoolpon.com/**. The DNS record at the
domain provider for `icoolpon.com` is:

| Type | Name | Value | TTL |
| ---- | ---- | ----- | --- |
| CNAME | `poker24` | `lehuya56.github.io` | 1 hour |

Do not proxy this record (Cloudflare users: set it to **DNS only**). GitHub Pages
is configured with this custom domain and `src/public/CNAME`; HTTPS is enforced.

### Any other static host

Serve the contents of `www/`. No server-side runtime, database or environment
variables are required.

## Cordova build (legacy mobile packaging)

The original Cordova configuration is still included.

```bash
cordova build --release
# APK: platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk
```

Signing and alignment commands from the original project:

```bash
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 \
  -keystore <path-to-keystore>/android.keystore \
  app-release-unsigned.apk android-app-key

zipalign -v 4 app-release-unsigned.apk app-release.apk
```

## Development notes

- Vite serves `src/index.html` as an ES module page, so `src/js/index.js` runs in
  **strict mode**. New globals must be declared (`let`/`const`) rather than
  assigned implicitly.
- Vite's HTML parser is stricter than Parcel's was. Avoid malformed attributes
  such as `<img src="x.png" / width="60">`; write `<img src="x.png" width="60">`.
- The old `mathjs.js` and `database.js` files are kept for history and are not
  imported by the app.
- Browser autoplay rules can block the first sound until the player interacts;
  `playSound()` swallows those rejections so gameplay is never interrupted.
- The service worker (`src/public/sw.js`) is registered only in production
  builds. Use `npm run build && npm run preview` to test offline mode and the
  install prompt.

## License

`UNLICENSED` — see `package.json`. Card and button artwork belongs to the
original Poker 24 project.
