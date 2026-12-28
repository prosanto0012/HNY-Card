# New Year 2027 — Rocket Launch Experience

A cinematic, non-scrolling (`100dvh`) interactive New Year 2027 celebration and personalized greeting experience. Light the fuse with a draggable matchstick to launch a winged rocket shuttle over an illuminated city skyline, watch golden fireworks morph `2026` into `2027` via an angelic quill pen, and reveal a shareable personalized message.

## Live Demo

- **Preview:** [New Year 2027 — Rocket Launch Experience](https://ais-pre-64q7t2jnpc6st7bnuupp6z-1058349423132.asia-east1.run.app)

## Features

- **Interactive Ignition & Rocket Launch**
  - Drag the lit matchstick to the fuse terminal (or click **Light the Fuse** / press `Enter`) to ignite the brass-and-mahogany detonator and attached rocket bomb charge.
  - Multi-stage GPU-composited launch featuring a winged space shuttle stack, twin boosters, retractable gantry arm, expanding exhaust plume, dynamic smoke particles, and harmonic camera rumble.
- **Cinematic `2026` → `2027` Fireworks Morph**
  - High-refresh-rate (`requestAnimationFrame` delta-time) Canvas particle simulation designed for smooth 60Hz–120Hz+ displays.
  - Sculpted 3D metallic-gold `2026` typography with diagonal specular sheen and pre-rendered diamond star glints.
  - An animated winged angelic quill pen dissolves the `6` and draws `7` in its place before holding `2027` and crossfading into the final greeting reveal.
- **Personalization Studio**
  - Customize **From**, **To**, and a personal **Message** with character counters, live validation, and four one-click message templates (*Success*, *Heartfelt*, *Adventure*, *Gratitude*).
  - Live greeting preview before launching.
- **Shareable Links & Keepsake Poster**
  - Zero-backend personalization encoded directly into URL query parameters (`?to=...&from=...&message=...`).
  - Built-in **Open a Link** dialog to load any shared greeting URL or query string.
  - One-click link copying, Web Share API support, downloadable PNG keepsake poster, and share shortcuts for WhatsApp, Facebook, Messenger, Telegram, X/Twitter, Reddit, Instagram, and TikTok.
- **Non-Scrolling Responsive Stage & Controls**
  - Strictly locked to `100dvh` with `viewport-fit=cover` across desktop and mobile devices.
  - Quiet top-right HUD for **Replay**, **Sound**, and **Fullscreen**.
- **Typography & SEO**
  - Editorial luxury pairing with **Cinzel** and **Cormorant Garamond**.
  - Full Open Graph, Twitter/X card, SVG starburst favicon, and `Schema.org` `WebApplication` JSON-LD metadata.

## Tech Stack

- **HTML5** (semantic markup, SVG skyline/shuttle/detonator artwork, native `<dialog>` modals)
- **CSS3** (GPU-composited `transform: translate3d` / `scale3d` / `opacity` animations, `@starting-style` modal transitions, responsive `clamp()` sizing)
- **Vanilla ES Modules (JavaScript)** (delta-time Canvas 2D fireworks engine, pointer/keyboard drag physics, URL state management, PNG poster export)
- **Vite** (dev server and production build tooling)
- **Node Test Runner (`node:test`)** with `tsx` for unit tests

## Project Structure

```text
.
├── index.html          # Main stage, SVG illustrations, dialogs, and SEO metadata
├── style.css           # Non-scrolling 100dvh layout, gold theme, GPU transitions
├── script.js           # Canvas fireworks engine, launch choreography, sharing logic
├── tests/
│   └── core.test.mjs   # Unit tests for validation, URLs, easing, and kinematics
├── package.json        # Scripts and tooling dependencies
└── vite.config.ts      # Vite configuration
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm**

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build for Production

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

### Other Scripts

```bash
npm run lint    # Run TypeScript type checking (tsc --noEmit)
npm run clean   # Remove build output (dist/)
```

## Running Tests

Unit tests cover text sanitization, greeting validation, URL encoding/parsing round-trips, social share intent URLs, Canvas text wrapping, rocket ascent kinematics, Bézier curve sampling, angelic pen stroke geometry, and easing functions.

```bash
npx tsx --test tests/core.test.mjs
```

## URL Personalization Format

You can share or open pre-personalized rockets using query parameters:

```text
https://your-domain.com/?to=Rahul&from=Priya&message=May%202027%20bring%20you%20peace%20and%20joy!
```

| Parameter | Required | Max Length | Description |
| :--- | :--- | :--- | :--- |
| `to` | Recommended | 40 chars | Recipient's name |
| `from` | Recommended | 40 chars | Sender's name |
| `message` | Optional | 220 chars | Custom New Year wish (defaults to a built-in greeting) |

All values are trimmed, stripped of control characters, collapsed for whitespace, and clamped to their maximum length.

## Performance Notes

- Animations rely strictly on compositor-friendly properties (`transform` and `opacity`) to avoid per-frame layout thrashing.
- Offscreen pre-rendered glint sprites and tightened additive bloom keep frame times low during dense particle morphs.
- Actual refresh rates above 60Hz (e.g., 90Hz, 120Hz, 144Hz) depend on the visitor's display hardware and browser settings.
- Note: Instagram and TikTok do not support prefilled web share URLs; the app copies your greeting link automatically and offers a downloadable PNG poster for stories and posts.

## License

This project is open for personal and celebratory use. Customize and share responsibly!# New Year 2027 — Rocket Launch Experience

A cinematic, non-scrolling (`100dvh`) interactive New Year 2027 celebration and personalized greeting experience. Light the fuse with a draggable matchstick to launch a winged rocket shuttle over an illuminated city skyline, watch golden fireworks morph `2026` into `2027` via an angelic quill pen, and reveal a shareable personalized message.

## Live Demo

- **Preview:** [New Year 2027 — Rocket Launch Experience](https://ais-pre-64q7t2jnpc6st7bnuupp6z-1058349423132.asia-east1.run.app)

## Features

- **Interactive Ignition & Rocket Launch**
  - Drag the lit matchstick to the fuse terminal (or click **Light the Fuse** / press `Enter`) to ignite the brass-and-mahogany detonator and attached rocket bomb charge.
  - Multi-stage GPU-composited launch featuring a winged space shuttle stack, twin boosters, retractable gantry arm, expanding exhaust plume, dynamic smoke particles, and harmonic camera rumble.
- **Cinematic `2026` → `2027` Fireworks Morph**
  - High-refresh-rate (`requestAnimationFrame` delta-time) Canvas particle simulation designed for smooth 60Hz–120Hz+ displays.
  - Sculpted 3D metallic-gold `2026` typography with diagonal specular sheen and pre-rendered diamond star glints.
  - An animated winged angelic quill pen dissolves the `6` and draws `7` in its place before holding `2027` and crossfading into the final greeting reveal.
- **Personalization Studio**
  - Customize **From**, **To**, and a personal **Message** with character counters, live validation, and four one-click message templates (*Success*, *Heartfelt*, *Adventure*, *Gratitude*).
  - Live greeting preview before launching.
- **Shareable Links & Keepsake Poster**
  - Zero-backend personalization encoded directly into URL query parameters (`?to=...&from=...&message=...`).
  - Built-in **Open a Link** dialog to load any shared greeting URL or query string.
  - One-click link copying, Web Share API support, downloadable PNG keepsake poster, and share shortcuts for WhatsApp, Facebook, Messenger, Telegram, X/Twitter, Reddit, Instagram, and TikTok.
- **Non-Scrolling Responsive Stage & Controls**
  - Strictly locked to `100dvh` with `viewport-fit=cover` across desktop and mobile devices.
  - Quiet top-right HUD for **Replay**, **Sound**, and **Fullscreen**.
- **Typography & SEO**
  - Editorial luxury pairing with **Cinzel** and **Cormorant Garamond**.
  - Full Open Graph, Twitter/X card, SVG starburst favicon, and `Schema.org` `WebApplication` JSON-LD metadata.

## Tech Stack

- **HTML5** (semantic markup, SVG skyline/shuttle/detonator artwork, native `<dialog>` modals)
- **CSS3** (GPU-composited `transform: translate3d` / `scale3d` / `opacity` animations, `@starting-style` modal transitions, responsive `clamp()` sizing)
- **Vanilla ES Modules (JavaScript)** (delta-time Canvas 2D fireworks engine, pointer/keyboard drag physics, URL state management, PNG poster export)
- **Vite** (dev server and production build tooling)
- **Node Test Runner (`node:test`)** with `tsx` for unit tests

## Project Structure

```text
.
├── index.html          # Main stage, SVG illustrations, dialogs, and SEO metadata
├── style.css           # Non-scrolling 100dvh layout, gold theme, GPU transitions
├── script.js           # Canvas fireworks engine, launch choreography, sharing logic
├── tests/
│   └── core.test.mjs   # Unit tests for validation, URLs, easing, and kinematics
├── package.json        # Scripts and tooling dependencies
└── vite.config.ts      # Vite configuration
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm**

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build for Production

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

### Other Scripts

```bash
npm run lint    # Run TypeScript type checking (tsc --noEmit)
npm run clean   # Remove build output (dist/)
```

## Running Tests

Unit tests cover text sanitization, greeting validation, URL encoding/parsing round-trips, social share intent URLs, Canvas text wrapping, rocket ascent kinematics, Bézier curve sampling, angelic pen stroke geometry, and easing functions.

```bash
npx tsx --test tests/core.test.mjs
```

## URL Personalization Format

You can share or open pre-personalized rockets using query parameters:

```text
https://your-domain.com/?to=Rahul&from=Priya&message=May%202027%20bring%20you%20peace%20and%20joy!
```

| Parameter | Required | Max Length | Description |
| :--- | :--- | :--- | :--- |
| `to` | Recommended | 40 chars | Recipient's name |
| `from` | Recommended | 40 chars | Sender's name |
| `message` | Optional | 220 chars | Custom New Year wish (defaults to a built-in greeting) |

All values are trimmed, stripped of control characters, collapsed for whitespace, and clamped to their maximum length.

## Performance Notes

- Animations rely strictly on compositor-friendly properties (`transform` and `opacity`) to avoid per-frame layout thrashing.
- Offscreen pre-rendered glint sprites and tightened additive bloom keep frame times low during dense particle morphs.
- Actual refresh rates above 60Hz (e.g., 90Hz, 120Hz, 144Hz) depend on the visitor's display hardware and browser settings.
- Note: Instagram and TikTok do not support prefilled web share URLs; the app copies your greeting link automatically and offers a downloadable PNG poster for stories and posts.

## License

This project is open for personal and celebratory use. Customize and share responsibly!# New Year 2027 — Rocket Launch Experience

A cinematic, non-scrolling (`100dvh`) interactive New Year 2027 celebration and personalized greeting experience. Light the fuse with a draggable matchstick to launch a winged rocket shuttle over an illuminated city skyline, watch golden fireworks morph `2026` into `2027` via an angelic quill pen, and reveal a shareable personalized message.

## Live Demo

- **Preview:** [New Year 2027 — Rocket Launch Experience](https://ais-pre-64q7t2jnpc6st7bnuupp6z-1058349423132.asia-east1.run.app)

## Features

- **Interactive Ignition & Rocket Launch**
  - Drag the lit matchstick to the fuse terminal (or click **Light the Fuse** / press `Enter`) to ignite the brass-and-mahogany detonator and attached rocket bomb charge.
  - Multi-stage GPU-composited launch featuring a winged space shuttle stack, twin boosters, retractable gantry arm, expanding exhaust plume, dynamic smoke particles, and harmonic camera rumble.
- **Cinematic `2026` → `2027` Fireworks Morph**
  - High-refresh-rate (`requestAnimationFrame` delta-time) Canvas particle simulation designed for smooth 60Hz–120Hz+ displays.
  - Sculpted 3D metallic-gold `2026` typography with diagonal specular sheen and pre-rendered diamond star glints.
  - An animated winged angelic quill pen dissolves the `6` and draws `7` in its place before holding `2027` and crossfading into the final greeting reveal.
- **Personalization Studio**
  - Customize **From**, **To**, and a personal **Message** with character counters, live validation, and four one-click message templates (*Success*, *Heartfelt*, *Adventure*, *Gratitude*).
  - Live greeting preview before launching.
- **Shareable Links & Keepsake Poster**
  - Zero-backend personalization encoded directly into URL query parameters (`?to=...&from=...&message=...`).
  - Built-in **Open a Link** dialog to load any shared greeting URL or query string.
  - One-click link copying, Web Share API support, downloadable PNG keepsake poster, and share shortcuts for WhatsApp, Facebook, Messenger, Telegram, X/Twitter, Reddit, Instagram, and TikTok.
- **Non-Scrolling Responsive Stage & Controls**
  - Strictly locked to `100dvh` with `viewport-fit=cover` across desktop and mobile devices.
  - Quiet top-right HUD for **Replay**, **Sound**, and **Fullscreen**.
- **Typography & SEO**
  - Editorial luxury pairing with **Cinzel** and **Cormorant Garamond**.
  - Full Open Graph, Twitter/X card, SVG starburst favicon, and `Schema.org` `WebApplication` JSON-LD metadata.

## Tech Stack

- **HTML5** (semantic markup, SVG skyline/shuttle/detonator artwork, native `<dialog>` modals)
- **CSS3** (GPU-composited `transform: translate3d` / `scale3d` / `opacity` animations, `@starting-style` modal transitions, responsive `clamp()` sizing)
- **Vanilla ES Modules (JavaScript)** (delta-time Canvas 2D fireworks engine, pointer/keyboard drag physics, URL state management, PNG poster export)
- **Vite** (dev server and production build tooling)
- **Node Test Runner (`node:test`)** with `tsx` for unit tests

## Project Structure

```text
.
├── index.html          # Main stage, SVG illustrations, dialogs, and SEO metadata
├── style.css           # Non-scrolling 100dvh layout, gold theme, GPU transitions
├── script.js           # Canvas fireworks engine, launch choreography, sharing logic
├── tests/
│   └── core.test.mjs   # Unit tests for validation, URLs, easing, and kinematics
├── package.json        # Scripts and tooling dependencies
└── vite.config.ts      # Vite configuration
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm**

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build for Production

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

### Other Scripts

```bash
npm run lint    # Run TypeScript type checking (tsc --noEmit)
npm run clean   # Remove build output (dist/)
```

## Running Tests

Unit tests cover text sanitization, greeting validation, URL encoding/parsing round-trips, social share intent URLs, Canvas text wrapping, rocket ascent kinematics, Bézier curve sampling, angelic pen stroke geometry, and easing functions.

```bash
npx tsx --test tests/core.test.mjs
```

## URL Personalization Format

You can share or open pre-personalized rockets using query parameters:

```text
https://your-domain.com/?to=Rahul&from=Priya&message=May%202027%20bring%20you%20peace%20and%20joy!
```

| Parameter | Required | Max Length | Description |
| :--- | :--- | :--- | :--- |
| `to` | Recommended | 40 chars | Recipient's name |
| `from` | Recommended | 40 chars | Sender's name |
| `message` | Optional | 220 chars | Custom New Year wish (defaults to a built-in greeting) |

All values are trimmed, stripped of control characters, collapsed for whitespace, and clamped to their maximum length.

## Performance Notes

- Animations rely strictly on compositor-friendly properties (`transform` and `opacity`) to avoid per-frame layout thrashing.
- Offscreen pre-rendered glint sprites and tightened additive bloom keep frame times low during dense particle morphs.
- Actual refresh rates above 60Hz (e.g., 90Hz, 120Hz, 144Hz) depend on the visitor's display hardware and browser settings.
- Note: Instagram and TikTok do not support prefilled web share URLs; the app copies your greeting link automatically and offers a downloadable PNG poster for stories and posts.

## License

This project is open for personal and celebratory use. Customize and share responsibly!# New Year 2027 — Rocket Launch Experience

A cinematic, non-scrolling (`100dvh`) interactive New Year 2027 celebration and personalized greeting experience. Light the fuse with a draggable matchstick to launch a winged rocket shuttle over an illuminated city skyline, watch golden fireworks morph `2026` into `2027` via an angelic quill pen, and reveal a shareable personalized message.

## Features

- **Interactive Ignition & Rocket Launch**
  - Drag the lit matchstick to the fuse terminal (or click **Light the Fuse** / press `Enter`) to ignite the brass-and-mahogany detonator and attached rocket bomb charge.
  - Multi-stage GPU-composited launch featuring a winged space shuttle stack, twin boosters, retractable gantry arm, expanding exhaust plume, dynamic smoke particles, and harmonic camera rumble.
- **Cinematic `2026` → `2027` Fireworks Morph**
  - High-refresh-rate (`requestAnimationFrame` delta-time) Canvas particle simulation designed for smooth 60Hz–120Hz+ displays.
  - Sculpted 3D metallic-gold `2026` typography with diagonal specular sheen and pre-rendered diamond star glints.
  - An animated winged angelic quill pen dissolves the `6` and draws `7` in its place before holding `2027` and crossfading into the final greeting reveal.
- **Personalization Studio**
  - Customize **From**, **To**, and a personal **Message** with character counters, live validation, and four one-click message templates (*Success*, *Heartfelt*, *Adventure*, *Gratitude*).
  - Live greeting preview before launching.
- **Shareable Links & Keepsake Poster**
  - Zero-backend personalization encoded directly into URL query parameters (`?to=...&from=...&message=...`).
  - Built-in **Open a Link** dialog to load any shared greeting URL or query string.
  - One-click link copying, Web Share API support, downloadable PNG keepsake poster, and share shortcuts for WhatsApp, Facebook, Messenger, Telegram, X/Twitter, Reddit, Instagram, and TikTok.
- **Non-Scrolling Responsive Stage & Controls**
  - Strictly locked to `100dvh` with `viewport-fit=cover` across desktop and mobile devices.
  - Quiet top-right HUD for **Replay**, **Sound**, and **Fullscreen**.
- **Typography & SEO**
  - Editorial luxury pairing with **Cinzel** and **Cormorant Garamond**.
  - Full Open Graph, Twitter/X card, SVG starburst favicon, and `Schema.org` `WebApplication` JSON-LD metadata.

## Tech Stack

- **HTML5** (semantic markup, SVG skyline/shuttle/detonator artwork, native `<dialog>` modals)
- **CSS3** (GPU-composited `transform: translate3d` / `scale3d` / `opacity` animations, `@starting-style` modal transitions, responsive `clamp()` sizing)
- **Vanilla ES Modules (JavaScript)** (delta-time Canvas 2D fireworks engine, pointer/keyboard drag physics, URL state management, PNG poster export)
- **Vite** (dev server and production build tooling with relative `base: './'` for GitHub Pages)
- **GitHub Actions** (automated build and deployment to GitHub Pages)
- **Node Test Runner (`node:test`)** with `tsx` for unit tests

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy-pages.yml   # Automated GitHub Pages build & deploy workflow
├── .nojekyll                  # Prevents Jekyll from interfering on GitHub Pages
├── public/
│   └── .nojekyll              # Copied into dist/ during Vite build
├── index.html                 # Main stage, SVG illustrations, dialogs, and SEO metadata
├── style.css                  # Non-scrolling 100dvh layout, gold theme, GPU transitions
├── script.js                  # Canvas fireworks engine, launch choreography, sharing logic
├── tests/
│   └── core.test.mjs          # Unit tests for validation, URLs, easing, and kinematics
├── package.json               # Scripts and tooling dependencies
├── vite.config.ts             # Vite config (base: './' for subpath compatibility)
└── README.md                  # Project documentation
```

## Deploy on GitHub Pages

### Option 1: GitHub Actions (Recommended)

This repository includes `.github/workflows/deploy-pages.yml` and `base: './'` in `vite.config.ts`.

1. Push your project files to the **`main`** branch of your GitHub repository.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Go to the **Actions** tab and wait for **Deploy to GitHub Pages** to turn green.
5. Open your live URL: `https://<your-username>.github.io/<your-repo-name>/`.

### Option 2: Deploy Directly from Branch (No Build Step)

Because `index.html`, `style.css`, and `script.js` are pure static files with relative paths (`./`) and `.nojekyll` is included:

1. Push the project files to the **`main`** branch.
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Wait ~1–2 minutes and open `https://<your-username>.github.io/<your-repo-name>/`.

## Getting Started Locally

### Prerequisites

- **Node.js** 18+ (22 recommended)
- **npm**

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build for Production

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

### Other Scripts

```bash
npm run lint    # Run TypeScript type checking (tsc --noEmit)
npm run clean   # Remove build output (dist/)
```

## Running Tests

Unit tests cover text sanitization, greeting validation, URL encoding/parsing round-trips, social share intent URLs, Canvas text wrapping, rocket ascent kinematics, Bézier curve sampling, angelic pen stroke geometry, and easing functions.

```bash
npx tsx --test tests/core.test.mjs
```

## URL Personalization Format

You can share or open pre-personalized rockets using query parameters:

```text
https://<your-username>.github.io/<your-repo-name>/?to=Rahul&from=Priya&message=May%202027%20bring%20you%20peace%20and%20joy!
```

| Parameter | Required | Max Length | Description |
| :--- | :--- | :--- | :--- |
| `to` | Recommended | 40 chars | Recipient's name |
| `from` | Recommended | 40 chars | Sender's name |
| `message` | Optional | 220 chars | Custom New Year wish (defaults to a built-in greeting) |

All values are trimmed, stripped of control characters, collapsed for whitespace, and clamped to their maximum length.

## Performance Notes

- Animations rely strictly on compositor-friendly properties (`transform` and `opacity`) to avoid per-frame layout thrashing.
- Offscreen pre-rendered glint sprites and tightened additive bloom keep frame times low during dense particle morphs.
- Actual refresh rates above 60Hz (e.g., 90Hz, 120Hz, 144Hz) depend on the visitor's display hardware and browser settings.
- Instagram and TikTok do not support prefilled web share URLs; the app copies your greeting link automatically and offers a downloadable PNG poster for stories and posts.
- Note: Do not open `index.html` by double-clicking it (`file://`), because modern browsers block ES module scripts over `file://`. Use `npm run dev`, a local HTTP server, or GitHub Pages instead.

## License

This project is open for personal and celebratory use. Customize and share responsibly!
