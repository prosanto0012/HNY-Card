/**
 * NEW YEAR 2027 — Non-Scrolling 120Hz Interactive Rocket Experience
 * Pure Vanilla ES Module (HTML5 / CSS3 / Vanilla JS)
 *
 * Exports pure helper functions so unit tests run directly in Node.js without a DOM.
 */

export const MAX_NAME_LEN = 40;
export const MAX_MSG_LEN = 220;
export const DEFAULT_MESSAGE =
  'May 2027 bring you happiness, lasting peace, bold milestones, and unforgettable memories.';

// ---------------------------------------------------------------------------
// PURE HELPERS (DOM-FREE & UNIT TESTABLE)
// ---------------------------------------------------------------------------

/**
 * Strip control characters, collapse repeated whitespace, trim, and clamp length.
 * @param {unknown} raw
 * @param {number} maxLen
 * @returns {string}
 */
export function sanitizeText(raw, maxLen = MAX_MSG_LEN) {
  if (raw === null || raw === undefined) return '';
  const cleaned = String(raw)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen).trim() : cleaned;
}

/**
 * Validate personalization form inputs.
 * @param {{ from?: string, to?: string, message?: string }} input
 */
export function validateGreetingInput(input = {}) {
  const from = sanitizeText(input.from, MAX_NAME_LEN);
  const to = sanitizeText(input.to, MAX_NAME_LEN);
  const rawMessage = sanitizeText(input.message, MAX_MSG_LEN);

  /** @type {{ from?: string, to?: string, message?: string }} */
  const errors = {};
  if (!from) {
    errors.from = 'Please enter your name.';
  } else if (from.length < 2) {
    errors.from = 'Name must be at least 2 characters.';
  }

  if (!to) {
    errors.to = 'Please enter the recipient’s name.';
  } else if (to.length < 2) {
    errors.to = 'Recipient name must be at least 2 characters.';
  }

  if (rawMessage && rawMessage.length > MAX_MSG_LEN) {
    errors.message = `Message must be ${MAX_MSG_LEN} characters or fewer.`;
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    data: {
      from,
      to,
      message: rawMessage || DEFAULT_MESSAGE,
    },
  };
}

/**
 * Parse a full URL or raw query string into validated greeting parameters.
 * @param {string} rawInput
 */
export function parseGreetingLink(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste a greeting link or query string first.' };
  }

  let search = '';
  try {
    if (trimmed.startsWith('?')) {
      search = trimmed;
    } else if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('file://')) {
      const parsed = new URL(trimmed);
      search = parsed.search;
    } else if (trimmed.includes('=') && (trimmed.includes('to=') || trimmed.includes('from=') || trimmed.includes('message='))) {
      search = trimmed.startsWith('?') ? trimmed : `?${trimmed.replace(/^[^?]*\?/, '')}`;
    } else {
      return { ok: false, error: 'Link format not recognized. Paste a full URL or ?to=...&from=...' };
    }
  } catch {
    return { ok: false, error: 'That URL could not be parsed. Please double-check and try again.' };
  }

  const params = new URLSearchParams(search);
  const to = sanitizeText(params.get('to'), MAX_NAME_LEN);
  const from = sanitizeText(params.get('from'), MAX_NAME_LEN);
  const message = sanitizeText(params.get('message'), MAX_MSG_LEN) || DEFAULT_MESSAGE;

  if (!to && !from) {
    return { ok: false, error: 'This link is missing recipient or sender details.' };
  }

  return {
    ok: true,
    data: {
      to: to || 'Friend',
      from: from || 'Someone Special',
      message,
    },
  };
}

/**
 * Build a clean shareable greeting URL with file:// fallback.
 * @param {string} baseHref
 * @param {{ from: string, to: string, message?: string }} data
 * @returns {string}
 */
export function buildGreetingUrl(baseHref, data) {
  const params = new URLSearchParams();
  params.set('to', sanitizeText(data.to, MAX_NAME_LEN) || 'Friend');
  params.set('from', sanitizeText(data.from, MAX_NAME_LEN) || 'Someone Special');
  const msg = sanitizeText(data.message, MAX_MSG_LEN);
  if (msg) {
    params.set('message', msg);
  }

  try {
    const url = new URL(baseHref);
    if (url.protocol === 'file:') {
      return `?${params.toString()}`;
    }
    url.search = params.toString();
    url.hash = '';
    return url.toString();
  } catch {
    return `?${params.toString()}`;
  }
}

/**
 * Build safe social sharing URLs for external platforms.
 * @param {string} shareUrl
 * @param {{ from: string, to: string }} data
 */
export function buildSocialShareUrls(shareUrl, data) {
  const to = sanitizeText(data.to, MAX_NAME_LEN) || 'Friend';
  const from = sanitizeText(data.from, MAX_NAME_LEN) || 'Someone Special';
  const headline = `${to}, ${from} sent you a New Year 2027 rocket celebration!`;
  const combined = `${headline} ${shareUrl}`;

  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(combined)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(headline)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(headline)}&url=${encodeURIComponent(shareUrl)}`,
    reddit: `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(headline)}`,
    messengerDeepLink: `fb-messenger://share/?link=${encodeURIComponent(shareUrl)}`,
  };
}

/**
 * Word-wrap text to fit within maxWidth using a supplied measurement callback.
 * @param {(text: string) => number} measureWidth
 * @param {string} text
 * @param {number} maxWidth
 * @returns {string[]}
 */
export function wrapCanvasText(measureWidth, text, maxWidth) {
  const words = sanitizeText(text, MAX_MSG_LEN * 2).split(' ').filter(Boolean);
  if (words.length === 0) return [];

  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Compute smooth rocket ascent kinematics (avoiding negative zero at t=0).
 * @param {number} elapsedSec
 * @param {number} durationSec
 * @param {number} maxTravelPx
 */
export function computeAscentKinematics(elapsedSec, durationSec, maxTravelPx) {
  const safeDur = Math.max(0.001, durationSec);
  const t = Math.max(0, Math.min(1, elapsedSec / safeDur));
  // Smooth cubic acceleration into high-velocity climb
  const eased = t * t * (0.38 + 0.62 * t);
  const yOffset = eased === 0 ? 0 : -maxTravelPx * eased;
  const scale = 1 - 0.34 * eased;
  const velocityFactor = 0.76 * t + 1.86 * t * t;
  const opacity = t < 0.76 ? 1 : Math.max(0, 1 - (t - 0.76) / 0.24);
  return { t, eased, yOffset, scale, velocityFactor, opacity };
}

/**
 * Clamp input to [0, 1] and apply smooth cubic ease-out.
 * @param {number} t
 * @returns {number}
 */
export function easeOutCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  return 1 - inv * inv * inv;
}

/**
 * Clamp input to [0, 1] and apply smooth cubic ease-in-out.
 * @param {number} t
 * @returns {number}
 */
export function easeInOutCubic(t) {
  const u = Math.max(0, Math.min(1, t));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/**
 * Clamp input to [0, 1] and apply smooth sinusoidal ease-in-out.
 * @param {number} t
 * @returns {number}
 */
export function easeInOutSine(t) {
  const u = Math.max(0, Math.min(1, t));
  return (1 - Math.cos(Math.PI * u)) * 0.5;
}

/**
 * Sample a point and normalized tangent along a quadratic Bezier curve.
 * @param {{ x: number, y: number }} p0
 * @param {{ x: number, y: number }} p1
 * @param {{ x: number, y: number }} p2
 * @param {number} t
 */
export function sampleQuadraticBezier(p0, p1, p2, t) {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  const x = inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x;
  const y = inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y;
  const dx = 2 * inv * (p1.x - p0.x) + 2 * u * (p2.x - p1.x);
  const dy = 2 * inv * (p1.y - p0.y) + 2 * u * (p2.y - p1.y);
  return { x, y, dx, dy };
}

/**
 * Sample stroke coordinates and tangent along the calligraphic "7" written by the angelic pen.
 * Phase 1 (0..0.38): top horizontal crossbar left -> right.
 * Phase 2 (0.38..1.0): sweeping diagonal stroke top-right -> bottom-left.
 * @param {number} cx
 * @param {number} cy
 * @param {number} w
 * @param {number} h
 * @param {number} progress
 */
export function sampleAngelicPenSeven(cx, cy, w, h, progress) {
  const p = Math.max(0, Math.min(1, progress));
  const sx = cx - w * 0.36;
  const sy = cy - h * 0.36;
  const ctrl1x = cx;
  const ctrl1y = cy - h * 0.39;
  const kx = cx + w * 0.36;
  const ky = cy - h * 0.36;
  const ctrl2x = cx + w * 0.09;
  const ctrl2y = cy + h * 0.02;
  const ex = cx - w * 0.14;
  const ey = cy + h * 0.37;

  if (p <= 0.38) {
    const u = p / 0.38;
    const pt = sampleQuadraticBezier({ x: sx, y: sy }, { x: ctrl1x, y: ctrl1y }, { x: kx, y: ky }, u);
    return {
      x: pt.x,
      y: pt.y,
      phase: 1,
      u,
      p,
      sx,
      sy,
      ctrl1x,
      ctrl1y,
      kx,
      ky,
      ctrl2x,
      ctrl2y,
      ex,
      ey,
    };
  }

  const u = (p - 0.38) / 0.62;
  const pt = sampleQuadraticBezier({ x: kx, y: ky }, { x: ctrl2x, y: ctrl2y }, { x: ex, y: ey }, u);
  return {
    x: pt.x,
    y: pt.y,
    phase: 2,
    u,
    p,
    sx,
    sy,
    ctrl1x,
    ctrl1y,
    kx,
    ky,
    ctrl2x,
    ctrl2y,
    ex,
    ey,
  };
}

// ---------------------------------------------------------------------------
// BROWSER RUNTIME (120HZ TYPED-ARRAY ENGINE & INTERACTIVE CHOREOGRAPHY)
// ---------------------------------------------------------------------------

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initExperience();
}

function initExperience() {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  // --- DOM REFERENCES ---
  const body = document.body;
  const cameraRig = document.getElementById('camera-rig');
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('fx-canvas'));
  const detonationFlash = document.getElementById('detonation-flash');
  const skylineLayer = document.getElementById('skyline-layer');
  const skylineWindows = document.getElementById('skyline-windows');

  const launchStage = document.getElementById('launch-stage');
  const padGlowAura = document.getElementById('pad-glow-aura');
  const rocketPadGroup = document.getElementById('rocket-pad-group');
  const gantryArm = document.getElementById('gantry-arm');
  const rocketVehicle = document.getElementById('rocket-vehicle');
  const rocketStreak = document.getElementById('rocket-streak');
  const rocketPlume = document.getElementById('rocket-plume');
  const detonatorGroup = document.getElementById('detonator-group');
  const fuseHotspot = document.getElementById('fuse-hotspot');
  const matchstick = document.getElementById('matchstick');

  const hudReplay = document.getElementById('hud-replay');
  const hudAudio = document.getElementById('hud-audio');
  const hudFullscreen = document.getElementById('hud-fullscreen');

  const heroKicker = document.getElementById('hero-kicker');
  const heroHeadline = document.getElementById('hero-headline');
  const heroSubline = document.getElementById('hero-subline');

  const revealRecipient = document.getElementById('reveal-recipient');
  const revealSender = document.getElementById('reveal-sender');
  const revealMessage = document.getElementById('reveal-message');
  const btnRevealShare = document.getElementById('btn-reveal-share');
  const btnRevealReplay = document.getElementById('btn-reveal-replay');
  const btnRevealCreate = document.getElementById('btn-reveal-create');

  const btnLightFuse = document.getElementById('btn-light-fuse');
  const btnOpenStudio = document.getElementById('btn-open-studio');
  const btnOpenLinkModal = document.getElementById('btn-open-link-modal');

  // Studio Dialog
  const studioDialog = /** @type {HTMLDialogElement} */ (document.getElementById('studio-dialog'));
  const studioForm = document.getElementById('studio-form');
  const btnStudioClose = document.getElementById('btn-studio-close');
  const btnStudioCancel = document.getElementById('btn-studio-cancel');
  const inputFrom = /** @type {HTMLInputElement} */ (document.getElementById('input-from'));
  const inputTo = /** @type {HTMLInputElement} */ (document.getElementById('input-to'));
  const inputMessage = /** @type {HTMLTextAreaElement} */ (document.getElementById('input-message'));
  const countFrom = document.getElementById('count-from');
  const countTo = document.getElementById('count-to');
  const countMessage = document.getElementById('count-message');
  const errorFrom = document.getElementById('error-from');
  const errorTo = document.getElementById('error-to');
  const errorMessage = document.getElementById('error-message');
  const miniPreviewText = document.getElementById('mini-preview-text');
  const formSummaryError = document.getElementById('form-summary-error');
  const tplButtons = Array.from(document.querySelectorAll('.tpl-btn'));

  // Share Dialog
  const shareDialog = /** @type {HTMLDialogElement} */ (document.getElementById('share-dialog'));
  const btnShareClose = document.getElementById('btn-share-close');
  const btnShareDone = document.getElementById('btn-share-done');
  const shareUrlInput = /** @type {HTMLInputElement} */ (document.getElementById('share-url-input'));
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnDownloadPoster = document.getElementById('btn-download-poster');
  const btnNativeShare = document.getElementById('btn-native-share');

  const shareButtons = {
    whatsapp: document.getElementById('share-whatsapp'),
    facebook: document.getElementById('share-facebook'),
    messenger: document.getElementById('share-messenger'),
    telegram: document.getElementById('share-telegram'),
    twitter: document.getElementById('share-twitter'),
    reddit: document.getElementById('share-reddit'),
    instagram: document.getElementById('share-instagram'),
    tiktok: document.getElementById('share-tiktok'),
  };

  // Open Link Dialog
  const openModal = /** @type {HTMLDialogElement} */ (document.getElementById('open-modal'));
  const modalForm = document.getElementById('modal-form');
  const btnModalClose = document.getElementById('btn-modal-close');
  const btnModalCancel = document.getElementById('btn-modal-cancel');
  const modalLinkInput = /** @type {HTMLInputElement} */ (document.getElementById('modal-link-input'));
  const modalError = document.getElementById('modal-error');

  const toastEl = document.getElementById('toast');

  // --- CANVAS SETUP (120Hz HIGH-EFFICIENCY 2D CONTEXT) ---
  const ctx = canvas.getContext('2d', { alpha: true });

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // --- APPLICATION STATE ---
  const greeting = {
    to: 'Friend',
    from: 'Someone Special',
    message: DEFAULT_MESSAGE,
    isPersonalized: false,
  };

  /** @type {'ready' | 'fuse' | 'launch' | 'explode' | 'morph2026' | 'pen2027' | 'hold2027' | 'reveal'} */
  let phase = 'ready';
  let phaseElapsed = 0;
  let phaseStartMs = performance.now();
  let runId = 0;
  let fuseProgress = 0;
  let shakeIntensity = 0;
  let ambientTimer = 0;
  let penSparkTimer = 0;
  let penCompletePopped = false;
  let lastTriggerEl = /** @type {HTMLElement | null} */ (null);
  let toastTimer = 0;
  let pageHidden = document.hidden;
  let hiddenAtMs = 0;

  // --- FUSE & MATCH GEOMETRY (computed dynamically from layout) ---
  const fuseP0 = { x: 0, y: 0 }; // Detonator terminal (start of burn)
  const fuseP1 = { x: 0, y: 0 }; // Control point curving down along deck
  const fuseP2 = { x: 0, y: 0 }; // Rocket nozzle base (end of burn)
  const matchHome = { x: 0, y: 0 };
  const matchPos = { x: 0, y: 0 };
  let matchWidth = 104;
  let isDraggingMatch = false;
  let matchPointerId = -1;
  let matchDragOffset = { x: 0, y: 0 };
  let matchNearFuse = false;
  let matchSpringing = false;
  let matchSparkTimer = 0;
  let rocketBaseCenter = { x: 0, y: 0 };
  let rocketMaxTravel = 400;

  // --- OFF-SCREEN PRE-RENDERED SPRITES (ZERO HOT-LOOP GRADIENTS) ---
  const sprites = createSprites();

  function createRadialSprite(size, stops) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    if (gctx) {
      const r = size / 2;
      const grad = gctx.createRadialGradient(r, r, 0, r, r, r);
      for (const [offset, color] of stops) {
        grad.addColorStop(offset, color);
      }
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, size, size);
    }
    return c;
  }

  function createSprites() {
    return {
      // 0 = champagne gold
      sparkGold: createRadialSprite(32, [
        [0, 'rgba(255, 253, 240, 1)'],
        [0.26, 'rgba(250, 224, 150, 0.96)'],
        [0.6, 'rgba(212, 175, 55, 0.42)'],
        [1, 'rgba(212, 175, 55, 0)'],
      ]),
      // 1 = incandescent ivory
      sparkIvory: createRadialSprite(32, [
        [0, 'rgba(255, 255, 255, 1)'],
        [0.32, 'rgba(255, 249, 224, 0.92)'],
        [0.68, 'rgba(245, 212, 148, 0.34)'],
        [1, 'rgba(245, 212, 148, 0)'],
      ]),
      // 2 = fiery amber ember
      sparkAmber: createRadialSprite(32, [
        [0, 'rgba(255, 248, 220, 1)'],
        [0.28, 'rgba(251, 191, 36, 0.95)'],
        [0.62, 'rgba(234, 88, 12, 0.48)'],
        [1, 'rgba(154, 52, 18, 0)'],
      ]),
      // 3 = cool silver highlight
      sparkSilver: createRadialSprite(32, [
        [0, 'rgba(255, 255, 255, 1)'],
        [0.35, 'rgba(226, 232, 240, 0.8)'],
        [0.7, 'rgba(148, 163, 184, 0.25)'],
        [1, 'rgba(148, 163, 184, 0)'],
      ]),
      bloomGold: createRadialSprite(128, [
        [0, 'rgba(255, 251, 235, 0.72)'],
        [0.28, 'rgba(245, 208, 138, 0.36)'],
        [0.65, 'rgba(212, 175, 55, 0.08)'],
        [1, 'rgba(212, 175, 55, 0)'],
      ]),
      smokeWarm: createRadialSprite(128, [
        [0, 'rgba(255, 224, 166, 0.56)'],
        [0.36, 'rgba(214, 164, 96, 0.32)'],
        [0.72, 'rgba(110, 74, 44, 0.14)'],
        [1, 'rgba(40, 26, 18, 0)'],
      ]),
      smokeCool: createRadialSprite(128, [
        [0, 'rgba(196, 206, 224, 0.44)'],
        [0.42, 'rgba(112, 126, 152, 0.24)'],
        [0.76, 'rgba(44, 54, 78, 0.1)'],
        [1, 'rgba(12, 18, 32, 0)'],
      ]),
      // Pre-rendered 4-point diamond star glint (1 drawImage call at 120Hz+)
      glintStar: (() => {
        const size = 64;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const g = c.getContext('2d');
        if (g) {
          const m = size * 0.5;
          const grad = g.createRadialGradient(m, m, 0, m, m, m * 0.72);
          grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
          grad.addColorStop(0.22, 'rgba(255, 249, 224, 0.85)');
          grad.addColorStop(0.6, 'rgba(245, 208, 138, 0.2)');
          grad.addColorStop(1, 'rgba(245, 208, 138, 0)');
          g.fillStyle = grad;
          g.fillRect(0, 0, size, size);

          g.fillStyle = '#fffdf4';
          g.beginPath();
          g.moveTo(m, 2);
          g.quadraticCurveTo(m + 2.2, m - 2.2, size - 2, m);
          g.quadraticCurveTo(m + 2.2, m + 2.2, m, size - 2);
          g.quadraticCurveTo(m - 2.2, m + 2.2, 2, m);
          g.quadraticCurveTo(m - 2.2, m - 2.2, m, 2);
          g.closePath();
          g.fill();
        }
        return c;
      })(),
    };
  }

  // --- TYPED-ARRAY POOLS (ZERO GC ALLOCATION IN 120HZ LOOP) ---
  const isCompact = () => viewW < 640;
  const STAR_COUNT = prefersReducedMotion ? 70 : 140;
  const MAX_PARTICLES = prefersReducedMotion ? 420 : isCompact() ? 720 : 960;
  const SPLIT_202_INDEX = Math.floor(MAX_PARTICLES * 0.72);
  const MAX_AMBIENT = prefersReducedMotion ? 140 : 380;
  const MAX_SMOKE = prefersReducedMotion ? 32 : 84;
  const MAX_BLOOMS = 14;

  // Starfield arrays
  const starX = new Float32Array(STAR_COUNT);
  const starY = new Float32Array(STAR_COUNT);
  const starSize = new Float32Array(STAR_COUNT);
  const starPhase = new Float32Array(STAR_COUNT);
  const starSpeed = new Float32Array(STAR_COUNT);
  const starTint = new Uint8Array(STAR_COUNT);

  // Primary rocket burst / 2026->2027 morph particles
  const pActive = new Uint8Array(MAX_PARTICLES);
  const px = new Float32Array(MAX_PARTICLES);
  const py = new Float32Array(MAX_PARTICLES);
  const pvx = new Float32Array(MAX_PARTICLES);
  const pvy = new Float32Array(MAX_PARTICLES);
  const ptx = new Float32Array(MAX_PARTICLES);
  const pty = new Float32Array(MAX_PARTICLES);
  const psize = new Float32Array(MAX_PARTICLES);
  const palpha = new Float32Array(MAX_PARTICLES);
  const pseed = new Float32Array(MAX_PARTICLES);
  const pkind = new Uint8Array(MAX_PARTICLES); // 0 gold, 1 ivory, 2 amber, 3 silver

  // Exact shared geometry so "202" never shifts while "6" dissolves into angelic-pen "7"
  const yearLayout = {
    fontPx: 140,
    fontStr: '800 140px "Cinzel", Georgia, "Times New Roman", serif',
    x202Left: 200,
    xDigit4Center: 600,
    centerY: 280,
    slot4W: 110,
    glyphH: 105,
    totalW: 440,
  };

  const targets202X = new Float32Array(SPLIT_202_INDEX);
  const targets202Y = new Float32Array(SPLIT_202_INDEX);
  const targets6X = new Float32Array(MAX_PARTICLES - SPLIT_202_INDEX);
  const targets6Y = new Float32Array(MAX_PARTICLES - SPLIT_202_INDEX);
  const targets7X = new Float32Array(MAX_PARTICLES - SPLIT_202_INDEX);
  const targets7Y = new Float32Array(MAX_PARTICLES - SPLIT_202_INDEX);
  let targets6Ready = false;
  let targets7Ready = false;

  // Offscreen cached metallic gold glyphs (rasterized ONCE per resize -> ~0.05ms drawImage at 120Hz+)
  const glyphCache = {
    g202: /** @type {HTMLCanvasElement | null} */ (null),
    g202X: 0,
    g202Y: 0,
    g202W: 0,
    g202H: 0,
    g6: /** @type {HTMLCanvasElement | null} */ (null),
    g7: /** @type {HTMLCanvasElement | null} */ (null),
    g4X: 0,
    g4Y: 0,
    g4W: 0,
    g4H: 0,
  };

  // Ambient / fuse / exhaust / firework sparks ring buffer
  const aActive = new Uint8Array(MAX_AMBIENT);
  const ax = new Float32Array(MAX_AMBIENT);
  const ay = new Float32Array(MAX_AMBIENT);
  const apx = new Float32Array(MAX_AMBIENT);
  const apy = new Float32Array(MAX_AMBIENT);
  const avx = new Float32Array(MAX_AMBIENT);
  const avy = new Float32Array(MAX_AMBIENT);
  const alife = new Float32Array(MAX_AMBIENT);
  const amax = new Float32Array(MAX_AMBIENT);
  const asize = new Float32Array(MAX_AMBIENT);
  const akind = new Uint8Array(MAX_AMBIENT);
  const agrav = new Float32Array(MAX_AMBIENT);
  let aCursor = 0;

  // Launch smoke puffs ring buffer
  const sActive = new Uint8Array(MAX_SMOKE);
  const sx = new Float32Array(MAX_SMOKE);
  const sy = new Float32Array(MAX_SMOKE);
  const svx = new Float32Array(MAX_SMOKE);
  const svy = new Float32Array(MAX_SMOKE);
  const slife = new Float32Array(MAX_SMOKE);
  const smax = new Float32Array(MAX_SMOKE);
  const ssize = new Float32Array(MAX_SMOKE);
  const swarm = new Uint8Array(MAX_SMOKE);
  let sCursor = 0;

  // Soft bloom glows ring buffer (replaces wireframe shockwave rings)
  const bActive = new Uint8Array(MAX_BLOOMS);
  const bx = new Float32Array(MAX_BLOOMS);
  const by = new Float32Array(MAX_BLOOMS);
  const bsize = new Float32Array(MAX_BLOOMS);
  const bmaxSize = new Float32Array(MAX_BLOOMS);
  const blife = new Float32Array(MAX_BLOOMS);
  const bmax = new Float32Array(MAX_BLOOMS);
  let bCursor = 0;

  // --- PRECISION TEXT LAYOUT & PARTICLE SAMPLER FOR 202 + (6 -> ANGELIC PEN 7) ---
  function sampleGlyphPixels(text, align, anchorX, centerY, outX, outY) {
    const off = document.createElement('canvas');
    const ow = Math.max(220, Math.min(820, Math.round(viewW * 0.94)));
    const oh = Math.max(140, Math.min(340, Math.round(yearLayout.fontPx * 1.45)));
    off.width = ow;
    off.height = oh;
    const octx = off.getContext('2d');
    if (!octx) return false;

    const originX = (viewW - ow) * 0.5;
    const originY = centerY - oh * 0.5;

    octx.clearRect(0, 0, ow, oh);
    octx.fillStyle = '#ffffff';
    octx.strokeStyle = '#ffffff';
    octx.lineWidth = Math.max(2, yearLayout.fontPx * 0.025);
    octx.textAlign = align;
    octx.textBaseline = 'middle';
    octx.font = yearLayout.fontStr;
    const localX = anchorX - originX;
    octx.fillText(text, localX, oh * 0.5);
    octx.strokeText(text, localX, oh * 0.5);

    const img = octx.getImageData(0, 0, ow, oh).data;
    const step = ow < 480 ? 2 : 3;
    const cxList = [];
    const cyList = [];

    for (let y = 0; y < oh; y += step) {
      const rowOffset = y * ow;
      for (let x = 0; x < ow; x += step) {
        if (img[(rowOffset + x) * 4 + 3] > 120) {
          cxList.push(x);
          cyList.push(y);
        }
      }
    }

    const total = cxList.length;
    if (total === 0) return false;
    const count = outX.length;
    const stride = total > count ? total / count : 1;

    for (let i = 0; i < count; i += 1) {
      const idx =
        total > count
          ? Math.floor((i * stride + ((i * 7) % 5) * 0.19) % total)
          : (i * 17) % total;
      outX[i] = originX + cxList[idx] + (Math.random() - 0.5) * (step * 1.1);
      outY[i] = originY + cyList[idx] + (Math.random() - 0.5) * (step * 1.1);
    }
    return true;
  }

  function renderCachedGlyph(text, align, textW) {
    const pad = Math.ceil(yearLayout.fontPx * 0.16);
    const cw = Math.max(60, Math.ceil(textW + pad * 2));
    const ch = Math.max(60, Math.ceil(yearLayout.fontPx * 1.32));
    const off = document.createElement('canvas');
    off.width = cw;
    off.height = ch;
    const g = off.getContext('2d');
    if (!g) return off;

    const anchorX = align === 'left' ? pad : cw * 0.5;
    const cy = ch * 0.5;

    g.font = yearLayout.fontStr;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';

    // 1. Sculpted 3D antique-bronze extruded bevel behind the glyph (pure transparent exterior)
    const depth = Math.max(3, Math.round(yearLayout.fontPx * 0.038));
    for (let step = depth; step >= 1; step -= 1) {
      const ratio = step / depth;
      const dx = step * 0.55;
      const dy = step * 1.15;
      g.fillStyle = ratio > 0.6 ? '#1c1003' : ratio > 0.3 ? '#4c2e07' : '#7a4d0e';
      g.fillText(text, anchorX + dx, cy + dy);
      g.strokeStyle = 'rgba(2, 4, 12, 0.72)';
      g.lineWidth = Math.max(3, yearLayout.fontPx * 0.042);
      g.strokeText(text, anchorX + dx, cy + dy);
    }

    // 2. Crisp midnight keyline separating metallic gold from starlight
    g.strokeStyle = 'rgba(2, 5, 14, 0.94)';
    g.lineWidth = Math.max(4.5, yearLayout.fontPx * 0.056);
    g.strokeText(text, anchorX, cy);

    // 3. Jewel-cut 24K champagne-gold beveled face gradient
    const halfH = yearLayout.glyphH * 0.54;
    const grad = g.createLinearGradient(0, cy - halfH, 0, cy + halfH);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.22, '#fde8b4');
    grad.addColorStop(0.47, '#e2b342');
    grad.addColorStop(0.54, '#fff6db');
    grad.addColorStop(0.76, '#c7901c');
    grad.addColorStop(1, '#7d520b');
    g.fillStyle = grad;
    g.fillText(text, anchorX, cy);

    // 4. Inner champagne highlight rim + diagonal specular light ribbon clipped strictly inside glyph letters
    const sheen = document.createElement('canvas');
    sheen.width = cw;
    sheen.height = ch;
    const sg = sheen.getContext('2d');
    if (sg) {
      sg.font = yearLayout.fontStr;
      sg.textAlign = align;
      sg.textBaseline = 'middle';
      sg.lineJoin = 'round';
      sg.fillStyle = '#ffffff';
      sg.fillText(text, anchorX, cy);

      sg.globalCompositeOperation = 'source-in';
      const diag = sg.createLinearGradient(0, cy - halfH, cw * 0.85, cy + halfH);
      diag.addColorStop(0, 'rgba(255, 255, 255, 0)');
      diag.addColorStop(0.36, 'rgba(255, 253, 240, 0.08)');
      diag.addColorStop(0.48, 'rgba(255, 255, 255, 0.42)');
      diag.addColorStop(0.58, 'rgba(255, 248, 220, 0.1)');
      diag.addColorStop(1, 'rgba(255, 255, 255, 0)');
      sg.fillStyle = diag;
      sg.fillRect(0, 0, cw, ch);

      g.drawImage(sheen, 0, 0);
    }

    // Subtle crisp champagne rim right around the bevel edge
    g.strokeStyle = 'rgba(255, 251, 228, 0.5)';
    g.lineWidth = Math.max(1.2, yearLayout.fontPx * 0.012);
    g.strokeText(text, anchorX, cy);

    return off;
  }

  function rebuildYearTargets() {
    const probe = document.createElement('canvas').getContext('2d');
    const fontPx = Math.max(78, Math.min(220, Math.round(viewW * 0.235), Math.round(viewH * 0.29)));
    const fontStr = `800 ${fontPx}px "Cinzel", Georgia, "Times New Roman", serif`;

    let w202 = fontPx * 1.95;
    let w6 = fontPx * 0.65;
    let w7 = fontPx * 0.62;
    if (probe) {
      probe.font = fontStr;
      w202 = probe.measureText('202').width;
      w6 = probe.measureText('6').width;
      w7 = probe.measureText('7').width;
    }

    const slot4W = Math.max(w6, w7);
    const gap = Math.max(2, fontPx * 0.02);
    const totalW = w202 + gap + slot4W;
    const leftX = (viewW - totalW) * 0.5;
    const centerY = Math.max(viewH * 0.28, viewH * 0.365);

    yearLayout.fontPx = fontPx;
    yearLayout.fontStr = fontStr;
    yearLayout.x202Left = leftX;
    yearLayout.xDigit4Center = leftX + w202 + gap + slot4W * 0.5;
    yearLayout.centerY = centerY;
    yearLayout.slot4W = slot4W;
    yearLayout.glyphH = fontPx * 0.74;
    yearLayout.totalW = totalW;

    const pad = Math.ceil(fontPx * 0.16);
    glyphCache.g202 = renderCachedGlyph('202', 'left', w202);
    glyphCache.g202X = leftX - pad;
    glyphCache.g202Y = centerY - glyphCache.g202.height * 0.5;
    glyphCache.g202W = glyphCache.g202.width;
    glyphCache.g202H = glyphCache.g202.height;

    glyphCache.g6 = renderCachedGlyph('6', 'center', slot4W);
    glyphCache.g7 = renderCachedGlyph('7', 'center', slot4W);
    glyphCache.g4W = glyphCache.g6.width;
    glyphCache.g4H = glyphCache.g6.height;
    glyphCache.g4X = yearLayout.xDigit4Center - glyphCache.g4W * 0.5;
    glyphCache.g4Y = centerY - glyphCache.g4H * 0.5;

    sampleGlyphPixels('202', 'left', yearLayout.x202Left, centerY, targets202X, targets202Y);
    targets6Ready = sampleGlyphPixels('6', 'center', yearLayout.xDigit4Center, centerY, targets6X, targets6Y);
    targets7Ready = sampleGlyphPixels('7', 'center', yearLayout.xDigit4Center, centerY, targets7X, targets7Y);
  }

  // --- SKYLINE WINDOWS (3 grouped <g> layers for silky compositor shimmer) ---
  function populateSkylineWindows() {
    if (!skylineWindows) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const groups = [
      document.createElementNS(svgNS, 'g'),
      document.createElementNS(svgNS, 'g'),
      document.createElementNS(svgNS, 'g'),
    ];
    groups[0].setAttribute('class', 'win-group win-group-a');
    groups[1].setAttribute('class', 'win-group win-group-b');
    groups[2].setAttribute('class', 'win-group win-group-c');

    const blocks = [
      [34, 156, 26, 54],
      [100, 134, 52, 74],
      [194, 144, 24, 64],
      [260, 122, 60, 86],
      [372, 140, 26, 68],
      [444, 110, 50, 98],
      [550, 146, 30, 62],
      [866, 140, 22, 68],
      [940, 108, 46, 100],
      [1042, 134, 32, 74],
      [1122, 118, 62, 90],
      [1234, 146, 30, 62],
      [1312, 130, 26, 78],
    ];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (const [bx0, by0, bw, bh] of blocks) {
      for (let y = by0; y < by0 + bh; y += 8) {
        for (let x = bx0; x < bx0 + bw; x += 7) {
          if (rand() < 0.38) continue;
          const rect = document.createElementNS(svgNS, 'rect');
          rect.setAttribute('x', String(x));
          rect.setAttribute('y', String(y));
          rect.setAttribute('width', '2.5');
          rect.setAttribute('height', '3.5');
          rect.setAttribute('rx', '0.5');
          const gIdx = Math.floor(rand() * 3);
          groups[gIdx].appendChild(rect);
        }
      }
    }

    skylineWindows.innerHTML = '';
    for (const g of groups) {
      skylineWindows.appendChild(g);
    }
  }

  // --- STARFIELD INIT ---
  function initStars() {
    for (let i = 0; i < STAR_COUNT; i += 1) {
      starX[i] = Math.random() * viewW;
      starY[i] = Math.random() * viewH * 0.78;
      starSize[i] = 3.2 + Math.random() * 5.2;
      starPhase[i] = Math.random() * Math.PI * 2;
      starSpeed[i] = 0.8 + Math.random() * 1.9;
      starTint[i] = Math.random() < 0.35 ? 1 : Math.random() < 0.7 ? 0 : 3;
    }
  }

  // --- LAYOUT SYNC (ROCKET, DETONATOR, FUSE BEZIER, MATCHSTICK) ---
  function updateStageLayout() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, viewW > 1800 ? 1.5 : 2);

    canvas.width = Math.max(1, Math.round(viewW * dpr));
    canvas.height = Math.max(1, Math.round(viewH * dpr));
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    initStars();
    rebuildYearTargets();

    // Measure actual DOM coordinates of detonator brass post and rocket nozzle
    const detRect = detonatorGroup.getBoundingClientRect();
    const padRect = rocketPadGroup.getBoundingClientRect();
    const rktRect = rocketVehicle.getBoundingClientRect();

    // Seat rocket shuttle engine bells (y=199/270) mathematically flush onto steel pad block (y=116/140)
    const padBlockTopOffset = padRect.width * (24 / 220); // distance from pad-svg bottom to y=116
    const rocketEmptyTail = rktRect.height * (71 / 270);  // transparent flame area below engine bell
    const exactRocketBottom = padBlockTopOffset - rocketEmptyTail;
    rocketVehicle.style.bottom = `${exactRocketBottom.toFixed(1)}px`;

    // Detonator + rocket bomb left brass post is SVG cx=14, cy=70 inside viewBox 132x98
    fuseP0.x = detRect.left + detRect.width * (14 / 132);
    fuseP0.y = detRect.top + detRect.height * (70 / 98);

    // Rocket nozzle base center (flush with steel launch deck block)
    rocketBaseCenter.x = padRect.left + padRect.width * 0.5;
    rocketBaseCenter.y = padRect.bottom - padBlockTopOffset;
    fuseP2.x = rocketBaseCenter.x + rktRect.width * 0.14;
    fuseP2.y = padRect.bottom - padBlockTopOffset + 4;

    // Curve dips gracefully along the harbor deck cleanly above bottom action bar
    fuseP1.x = (fuseP0.x + fuseP2.x) * 0.52;
    fuseP1.y = Math.max(fuseP0.y, fuseP2.y) + Math.min(22, viewH * 0.03);

    // Maximum climb puts rocket apex cleanly at upper-middle sky (~30% height)
    rocketMaxTravel = Math.max(220, padRect.top - viewH * 0.16 + padRect.height * 0.42);

    // Place hotspot right on detonator terminal post
    fuseHotspot.style.left = `${fuseP0.x}px`;
    fuseHotspot.style.top = `${fuseP0.y}px`;

    // Matchstick resting home: poised above-right of fuse terminal with safe right-edge padding
    matchWidth = Math.max(82, Math.min(118, viewW * 0.13));
    const rightMargin = Math.min(viewW - matchWidth * 0.64 - 8, fuseP0.x + Math.max(76, Math.min(136, viewW * 0.13)));
    matchHome.x = rightMargin;
    matchHome.y = Math.max(viewH * 0.44, fuseP0.y - Math.max(58, Math.min(92, viewH * 0.11)));

    if (!isDraggingMatch && phase === 'ready') {
      matchPos.x = matchHome.x;
      matchPos.y = matchHome.y;
      applyMatchTransform();
    }
  }

  function applyMatchTransform() {
    const rot = isDraggingMatch ? -26 : -18;
    const scale = isDraggingMatch ? 1.08 : 1;
    matchstick.style.transform = `translate3d(${matchPos.x.toFixed(1)}px, ${matchPos.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`;
  }

  function getMatchFlameTip() {
    // Flame center sits ~32% left of matchstick center along its rotated axis
    const angleRad = ((isDraggingMatch ? -26 : -18) * Math.PI) / 180;
    const offset = -matchWidth * 0.31;
    return {
      x: matchPos.x + Math.cos(angleRad) * offset,
      y: matchPos.y + Math.sin(angleRad) * offset,
    };
  }

  // --- PARTICLE SPAWNERS ---
  function spawnAmbientSpark(x, y, vx, vy, size, maxLife, kind, grav = 90) {
    const i = aCursor;
    aCursor = (aCursor + 1) % MAX_AMBIENT;
    aActive[i] = 1;
    ax[i] = x;
    ay[i] = y;
    apx[i] = x;
    apy[i] = y;
    avx[i] = vx;
    avy[i] = vy;
    alife[i] = 0;
    amax[i] = maxLife;
    asize[i] = size;
    akind[i] = kind;
    agrav[i] = grav;
  }

  function spawnSmoke(x, y, vx, vy, size, maxLife, isWarm) {
    const i = sCursor;
    sCursor = (sCursor + 1) % MAX_SMOKE;
    sActive[i] = 1;
    sx[i] = x;
    sy[i] = y;
    svx[i] = vx;
    svy[i] = vy;
    slife[i] = 0;
    smax[i] = maxLife;
    ssize[i] = size;
    swarm[i] = isWarm ? 1 : 0;
  }

  function spawnBloom(x, y, startSize, maxSize, maxLife) {
    const i = bCursor;
    bCursor = (bCursor + 1) % MAX_BLOOMS;
    bActive[i] = 1;
    bx[i] = x;
    by[i] = y;
    bsize[i] = startSize;
    bmaxSize[i] = maxSize;
    blife[i] = 0;
    bmax[i] = maxLife;
  }

  function triggerAmbientFirework(cx, cy, count = 48) {
    spawnBloom(cx, cy, 42, Math.min(280, viewW * 0.28), 0.72);
    const baseHue = Math.random() < 0.72 ? 0 : Math.random() < 0.85 ? 1 : 3;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 55 + Math.random() * (isCompact() ? 115 : 195);
      const kind = Math.random() < 0.28 ? 1 : baseHue;
      spawnAmbientSpark(
        cx,
        cy,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 18,
        4.5 + Math.random() * 6.2,
        0.95 + Math.random() * 0.75,
        kind,
        118
      );
    }
    audio.pop();
  }

  function igniteMainExplosion() {
    const ex = rocketBaseCenter.x;
    const ey = Math.max(viewH * 0.24, viewH * 0.34);

    // Massive golden bloom flash
    spawnBloom(ex, ey, 90, Math.min(680, Math.max(viewW, viewH) * 0.62), 0.95);
    detonationFlash.classList.add('active');
    window.setTimeout(() => detonationFlash.classList.remove('active'), 110);
    shakeIntensity = 13;

    // Blast all primary particles outward in lush layered chrysanthemum shells
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const layer = Math.random();
      const speed =
        layer < 0.22
          ? 40 + Math.random() * 140
          : layer < 0.72
            ? 140 + Math.random() * (isCompact() ? 220 : 340)
            : 290 + Math.random() * (isCompact() ? 210 : 320);

      pActive[i] = 1;
      px[i] = ex + (Math.random() - 0.5) * 14;
      py[i] = ey + (Math.random() - 0.5) * 14;
      pvx[i] = Math.cos(angle) * speed;
      pvy[i] = Math.sin(angle) * speed * 0.86;
      pseed[i] = Math.random() * Math.PI * 2;
      psize[i] = layer < 0.25 ? 8.5 + Math.random() * 7.5 : 5 + Math.random() * 6.5;
      palpha[i] = 1;
      const roll = Math.random();
      pkind[i] = roll < 0.52 ? 0 : roll < 0.82 ? 1 : roll < 0.95 ? 2 : 3;
    }

    audio.boom();
  }

  function assign2026Targets() {
    for (let i = 0; i < SPLIT_202_INDEX; i += 1) {
      ptx[i] = targets202X[i];
      pty[i] = targets202Y[i];
    }
    if (targets6Ready) {
      for (let i = SPLIT_202_INDEX; i < MAX_PARTICLES; i += 1) {
        const j = i - SPLIT_202_INDEX;
        ptx[i] = targets6X[j];
        pty[i] = targets6Y[j];
      }
    }
    spawnBloom(viewW * 0.5, yearLayout.centerY, 72, Math.min(380, viewW * 0.42), 0.9);
    audio.morphChime();
  }

  function dissolveSixForAngelicPen() {
    penCompletePopped = false;
    penSparkTimer = 0;
    // Keep "202" rock-solid! Dissolve ONLY the "6" particles gently outward into glowing embers
    for (let i = SPLIT_202_INDEX; i < MAX_PARTICLES; i += 1) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.9;
      const spd = 75 + Math.random() * 195;
      pvx[i] = Math.cos(ang) * spd;
      pvy[i] = Math.sin(ang) * spd - 55;
      pkind[i] = Math.random() < 0.5 ? 1 : 0;
    }
    spawnBloom(yearLayout.xDigit4Center, yearLayout.centerY, 26, Math.min(240, viewW * 0.25), 0.7);
  }

  function lockRightDigitOntoSeven() {
    if (!targets7Ready) return;
    for (let i = SPLIT_202_INDEX; i < MAX_PARTICLES; i += 1) {
      const j = i - SPLIT_202_INDEX;
      ptx[i] = targets7X[j];
      pty[i] = targets7Y[j];
    }
  }

  // --- SYNTHESIZED WEB AUDIO (INITIALIZED ONLY AFTER USER INTERACTION) ---
  const audio = {
    ctx: /** @type {AudioContext | null} */ (null),
    enabled: false,
    ensure() {
      if (this.ctx) return this.ctx;
      const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      return this.ctx;
    },
    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        const c = this.ensure();
        if (c && c.state === 'suspended') c.resume().catch(() => {});
        this.chime(587.33, 0.14);
      }
      hudAudio.setAttribute('aria-pressed', String(this.enabled));
      hudAudio.setAttribute('aria-label', this.enabled ? 'Mute sound' : 'Enable sound');
      showToast(this.enabled ? 'Sound enabled' : 'Sound muted');
    },
    noiseBuffer(c, duration) {
      const len = Math.max(1, Math.floor(c.sampleRate * duration));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    },
    fuseSizzle() {
      if (!this.enabled) return;
      const c = this.ensure();
      if (!c) return;
      const now = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer(c, 1.35);
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(4800, now + 1.25);
      filter.Q.value = 1.4;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.32);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(now);
      src.stop(now + 1.35);
    },
    liftoff() {
      if (!this.enabled) return;
      const c = this.ensure();
      if (!c) return;
      const now = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer(c, 2.0);
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 1.9);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(now);
      src.stop(now + 2.0);
    },
    boom() {
      if (!this.enabled) return;
      const c = this.ensure();
      if (!c) return;
      const now = c.currentTime;

      const osc = c.createOscillator();
      const oscGain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(132, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.85);
      oscGain.gain.setValueAtTime(0.32, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(oscGain).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.92);

      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer(c, 1.4);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(980, now);
      lp.frequency.exponentialRampToValueAtTime(110, now + 1.35);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.28, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 1.38);
      src.connect(lp).connect(ng).connect(c.destination);
      src.start(now);
      src.stop(now + 1.4);
    },
    morphChime() {
      if (!this.enabled) return;
      this.chime(523.25, 0.22);
      window.setTimeout(() => this.chime(659.25, 0.2), 110);
      window.setTimeout(() => this.chime(783.99, 0.24), 220);
      window.setTimeout(() => this.chime(1046.5, 0.34), 340);
    },
    pop() {
      if (!this.enabled) return;
      const c = this.ensure();
      if (!c) return;
      const now = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer(c, 0.32);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(640 + Math.random() * 500, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      src.connect(bp).connect(g).connect(c.destination);
      src.start(now);
      src.stop(now + 0.32);
    },
    chime(freq, dur) {
      const c = this.ensure();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    },
  };

  // --- STATE TRANSITIONS & CHOREOGRAPHY ---
  function setPhase(next) {
    phase = next;
    phaseElapsed = 0;
    phaseStartMs = performance.now();
    body.dataset.state = next;
  }

  function applyGreetingToDOM() {
    if (greeting.isPersonalized) {
      heroKicker.textContent = 'Private Celebration';
      heroHeadline.textContent = `${greeting.to}, ${greeting.from} sent you a rocket`;
      heroSubline.textContent = 'Drag the match to the fuse — or tap Light Fuse';
    } else {
      heroKicker.textContent = 'Midnight Celebration';
      heroHeadline.textContent = 'New Year 2027';
      heroSubline.textContent = 'Drag the match to the fuse — or tap Light Fuse';
    }

    revealRecipient.textContent = greeting.to;
    revealSender.textContent = `from ${greeting.from}`;
    revealMessage.textContent = greeting.message;
  }

  function resetSceneToReady() {
    runId += 1;
    setPhase('ready');
    fuseProgress = 0;
    shakeIntensity = 0;
    ambientTimer = 0;
    isDraggingMatch = false;
    matchSpringing = false;
    matchNearFuse = false;

    cameraRig.style.transform = '';
    launchStage.classList.remove('hidden-stage');
    skylineLayer.classList.remove('lit');
    padGlowAura.classList.remove('hot');
    gantryArm.classList.remove('retracted');
    detonatorGroup.classList.remove('plunged');
    rocketPlume.classList.remove('ignited');
    rocketVehicle.style.transform = 'translate3d(-50%, 0, 0)';
    rocketVehicle.style.opacity = '1';
    lastRocketOpacity = '1';
    rocketStreak.style.transform = 'translate3d(-50%, 0, 0) scaleY(0)';
    rocketStreak.style.opacity = '0';
    detonationFlash.classList.remove('active');

    fuseHotspot.style.opacity = '1';
    fuseHotspot.style.pointerEvents = 'auto';
    fuseHotspot.classList.remove('snap-active');
    matchstick.style.opacity = '1';
    matchstick.style.pointerEvents = 'auto';
    hudReplay.hidden = true;

    for (let i = 0; i < MAX_PARTICLES; i += 1) pActive[i] = 0;
    for (let i = 0; i < MAX_SMOKE; i += 1) sActive[i] = 0;
    for (let i = 0; i < MAX_BLOOMS; i += 1) bActive[i] = 0;

    updateStageLayout();
  }

  function startLaunchSequence() {
    if (phase !== 'ready') return;
    runId += 1;
    setPhase('fuse');
    fuseProgress = 0;
    isDraggingMatch = false;
    matchNearFuse = false;

    // Hide interactive controls cleanly during cinematic
    fuseHotspot.style.opacity = '0';
    fuseHotspot.style.pointerEvents = 'none';
    matchstick.style.opacity = '0';
    matchstick.style.pointerEvents = 'none';
    detonatorGroup.classList.add('plunged');
    padGlowAura.classList.add('hot');
    skylineLayer.classList.add('lit');
    hudReplay.hidden = false;

    audio.fuseSizzle();
  }

  function replaySequence() {
    resetSceneToReady();
    // Short breath so browser paints pad before launching right back into the fuse
    const activeRun = runId;
    window.setTimeout(() => {
      if (activeRun === runId && phase === 'ready') {
        startLaunchSequence();
      }
    }, 90);
  }

  // --- MAIN 120HZ ANIMATION LOOP ---
  let lastFrameMs = performance.now();
  let lastRocketOpacity = '1';

  function tick() {
    window.requestAnimationFrame(tick);
    const frameNow = performance.now();
    if (pageHidden) {
      lastFrameMs = frameNow;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (frameNow - lastFrameMs) / 1000));
    lastFrameMs = frameNow;
    phaseElapsed = Math.max(0, (frameNow - phaseStartMs) / 1000);

    // 1. Subtle spring return for matchstick if released away from fuse
    if (phase === 'ready' && !isDraggingMatch && matchSpringing) {
      const k = 1 - Math.exp(-14 * dt);
      matchPos.x += (matchHome.x - matchPos.x) * k;
      matchPos.y += (matchHome.y - matchPos.y) * k;
      if (Math.hypot(matchHome.x - matchPos.x, matchHome.y - matchPos.y) < 0.6) {
        matchPos.x = matchHome.x;
        matchPos.y = matchHome.y;
        matchSpringing = false;
      }
      applyMatchTransform();
    }

    // 2. Match flame embers in ready state
    if (phase === 'ready' && !prefersReducedMotion) {
      matchSparkTimer += dt;
      if (matchSparkTimer > (isDraggingMatch ? 0.025 : 0.085)) {
        matchSparkTimer = 0;
        const tip = getMatchFlameTip();
        spawnAmbientSpark(
          tip.x + (Math.random() - 0.5) * 4,
          tip.y - 4,
          (Math.random() - 0.5) * 28,
          -26 - Math.random() * 44,
          3.2 + Math.random() * 3.4,
          0.36 + Math.random() * 0.25,
          2,
          -25
        );
      }
    }

    // 3. State machine choreography
    if (phase === 'fuse') {
      const dur = 1.32;
      fuseProgress = Math.min(1, phaseElapsed / dur);
      const pt = sampleQuadraticBezier(fuseP0, fuseP1, fuseP2, fuseProgress);

      // Spray hot sizzling sparks along the burning fuse
      const count = prefersReducedMotion ? 2 : 5;
      for (let i = 0; i < count; i += 1) {
        const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
        const spd = 45 + Math.random() * 145;
        spawnAmbientSpark(
          pt.x,
          pt.y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 24,
          3.6 + Math.random() * 4.2,
          0.26 + Math.random() * 0.34,
          Math.random() < 0.45 ? 1 : 2,
          240
        );
      }

      if (fuseProgress > 0.72) {
        gantryArm.classList.add('retracted');
        shakeIntensity = Math.max(shakeIntensity, 2.2);
      }

      if (phaseElapsed >= dur) {
        setPhase('launch');
        rocketPlume.classList.add('ignited');
        audio.liftoff();
      }
    } else if (phase === 'launch') {
      const dur = 1.85;
      const k = computeAscentKinematics(phaseElapsed, dur, rocketMaxTravel);
      rocketVehicle.style.transform = `translate3d(-50%, ${k.yOffset.toFixed(2)}px, 0) scale(${k.scale.toFixed(3)})`;
      const nextOpacity = k.opacity.toFixed(3);
      if (nextOpacity !== lastRocketOpacity) {
        lastRocketOpacity = nextOpacity;
        rocketVehicle.style.opacity = nextOpacity;
      }
      const streakScale = Math.min(1, (k.velocityFactor * 108) / 260);
      rocketStreak.style.transform = `translate3d(-50%, 0, 0) scaleY(${streakScale.toFixed(3)})`;
      rocketStreak.style.opacity = Math.min(0.95, 0.25 + k.t * 0.85).toFixed(3);

      const nozzleX = rocketBaseCenter.x;
      const nozzleY = fuseP2.y + k.yOffset;
      shakeIntensity = Math.max(shakeIntensity, (1 - k.t * 0.5) * 5.2);

      // Billowing smoke across launch deck during early climb
      if (k.t < 0.55 && !prefersReducedMotion) {
        const smokes = k.t < 0.22 ? 2 : 1;
        for (let i = 0; i < smokes; i += 1) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          spawnSmoke(
            rocketBaseCenter.x + (Math.random() - 0.5) * 28,
            fuseP2.y + 4,
            dir * (28 + Math.random() * 92),
            -12 - Math.random() * 34,
            26 + Math.random() * 30,
            1.4 + Math.random() * 1.1,
            k.t < 0.25 || Math.random() < 0.45
          );
        }
      }

      // Fiery exhaust trail sparks
      const sparks = prefersReducedMotion ? 2 : 6;
      for (let i = 0; i < sparks; i += 1) {
        spawnAmbientSpark(
          nozzleX + (Math.random() - 0.5) * 14,
          nozzleY + Math.random() * 12,
          (Math.random() - 0.5) * 76,
          120 + Math.random() * 185,
          4.2 + Math.random() * 5.2,
          0.32 + Math.random() * 0.34,
          Math.random() < 0.55 ? 2 : 0,
          110
        );
      }

      if (phaseElapsed >= dur) {
        launchStage.classList.add('hidden-stage');
        rocketPlume.classList.remove('ignited');
        setPhase('explode');
        igniteMainExplosion();
      }
    } else if (phase === 'explode') {
      if (phaseElapsed >= 0.92) {
        setPhase('morph2026');
        assign2026Targets();
      }
    } else if (phase === 'morph2026') {
      // Clear 2.4s showcase so radiant "2026" reads cleanly before transforming
      if (phaseElapsed >= 2.4) {
        setPhase('pen2027');
        dissolveSixForAngelicPen();
      }
    } else if (phase === 'pen2027') {
      // Angelic pen inscribes "7" in place of "6" while "202" stays illuminated
      const penStart = 0.22;
      const penEnd = 1.98;
      const rawPen = Math.max(0, Math.min(1, (phaseElapsed - penStart) / (penEnd - penStart)));
      const penProgress = easeInOutSine(rawPen);

      if (penProgress > 0 && penProgress < 1 && !prefersReducedMotion) {
        const nib = sampleAngelicPenSeven(
          yearLayout.xDigit4Center,
          yearLayout.centerY,
          yearLayout.slot4W,
          yearLayout.glyphH,
          penProgress
        );
        penSparkTimer += dt;
        if (penSparkTimer > 0.016) {
          penSparkTimer = 0;
          for (let i = 0; i < 3; i += 1) {
            spawnAmbientSpark(
              nib.x + (Math.random() - 0.5) * 5,
              nib.y + (Math.random() - 0.5) * 5,
              (Math.random() - 0.5) * 58,
              -22 - Math.random() * 64,
              3.5 + Math.random() * 4.2,
              0.42 + Math.random() * 0.38,
              Math.random() < 0.45 ? 1 : 0,
              24
            );
          }
        }
      }

      if (penProgress >= 0.72 && !penCompletePopped && phaseElapsed < penEnd) {
        lockRightDigitOntoSeven();
      }

      if (penProgress >= 1 && !penCompletePopped) {
        penCompletePopped = true;
        lockRightDigitOntoSeven();
        spawnBloom(yearLayout.xDigit4Center, yearLayout.centerY, 40, Math.min(360, viewW * 0.38), 0.95);
        audio.morphChime();
      }

      if (phaseElapsed >= 2.35) {
        setPhase('hold2027');
        ambientTimer = 0.45;
      }
    } else if (phase === 'hold2027') {
      // Keep blazing "2027" for 1.8 seconds (1.5-2s range) before revealing the greeting text
      ambientTimer += dt;
      if (ambientTimer > 0.6) {
        ambientTimer = 0;
        const side = Math.random() < 0.5 ? 0.16 : 0.84;
        triggerAmbientFirework(
          viewW * (side + (Math.random() - 0.5) * 0.06),
          viewH * (0.2 + Math.random() * 0.22),
          prefersReducedMotion ? 16 : 34
        );
      }
      if (phaseElapsed >= 1.8) {
        setPhase('reveal');
        for (let i = 0; i < MAX_PARTICLES; i += 1) {
          const dx = px[i] - viewW * 0.5;
          const dy = py[i] - yearLayout.centerY;
          pvx[i] = dx * (0.28 + Math.random() * 0.4);
          pvy[i] = dy * (0.24 + Math.random() * 0.35) - 26;
        }
        triggerAmbientFirework(viewW * 0.22, viewH * 0.26, 40);
        triggerAmbientFirework(viewW * 0.78, viewH * 0.24, 40);
      }
    } else if (phase === 'reveal') {
      ambientTimer += dt;
      if (ambientTimer > 1.35) {
        ambientTimer = 0;
        triggerAmbientFirework(
          viewW * (0.14 + Math.random() * 0.72),
          viewH * (0.16 + Math.random() * 0.34),
          prefersReducedMotion ? 18 : 42
        );
      }
    }

    // 4. Camera Shake (smooth frame-rate-independent harmonic rumble identical at 60Hz/120Hz/240Hz)
    if (shakeIntensity > 0.12) {
      const tSec = frameNow * 0.001;
      const sxOff = (Math.sin(tSec * 46) * 0.65 + Math.sin(tSec * 79) * 0.35) * shakeIntensity;
      const syOff = (Math.cos(tSec * 53) * 0.65 + Math.sin(tSec * 91) * 0.35) * shakeIntensity;
      cameraRig.style.transform = `translate3d(${sxOff.toFixed(2)}px, ${syOff.toFixed(2)}px, 0)`;
      shakeIntensity *= Math.exp(-6.2 * dt);
    } else if (shakeIntensity > 0) {
      shakeIntensity = 0;
      cameraRig.style.transform = '';
    }

    // 5. Render Frame
    renderFrame(dt, frameNow * 0.001);
  }

  function drawDiamondGlint(x, y, radius, alpha) {
    if (!ctx || alpha <= 0.03) return;
    const sz = radius * 2.8;
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprites.glintStar, x - sz * 0.5, y - sz * 0.5, sz, sz);
  }

  function drawYearShowcaseAtmosphere(timeSec, alpha, rightDigit) {
    if (!ctx || alpha <= 0.02) return;
    const cx = viewW * 0.5;
    const cy = yearLayout.centerY;
    const auraW = yearLayout.totalW * 1.18 * (1 + 0.03 * Math.sin(timeSec * 3.2));
    const auraH = yearLayout.glyphH * 2.05;

    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.3;
    ctx.drawImage(sprites.bloomGold, cx - auraW * 0.5, cy - auraH * 0.5, auraW, auraH);

    if (!prefersReducedMotion) {
      // Zero-allocation animated jewel star glints catching edges of 2026 / 2027
      const h = yearLayout.glyphH;
      const w = yearLayout.totalW;
      const base = 7 + yearLayout.fontPx * 0.055;
      const rx = rightDigit === '7' ? cx + w * 0.42 : cx + w * 0.37;

      const p0 = Math.sin(timeSec * 3.4 + 0.2);
      if (p0 > 0.2) drawDiamondGlint(cx - w * 0.43, cy - h * 0.36, base * p0 * p0, alpha * p0 * 0.9);
      const p1 = Math.sin(timeSec * 3.4 + 1.8);
      if (p1 > 0.2) drawDiamondGlint(cx - w * 0.12, cy + h * 0.34, base * p1 * p1, alpha * p1 * 0.9);
      const p2 = Math.sin(timeSec * 3.4 + 3.1);
      if (p2 > 0.2) drawDiamondGlint(cx + w * 0.14, cy - h * 0.38, base * p2 * p2, alpha * p2 * 0.9);
      const p3 = Math.sin(timeSec * 3.4 + 4.4);
      if (p3 > 0.2) drawDiamondGlint(rx, cy - h * 0.34, base * p3 * p3, alpha * p3 * 0.9);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawMetallicYearGlyph(kind, alpha) {
    if (!ctx || alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    if (kind === '202' && glyphCache.g202) {
      ctx.drawImage(glyphCache.g202, glyphCache.g202X, glyphCache.g202Y, glyphCache.g202W, glyphCache.g202H);
    } else if (kind === '6' && glyphCache.g6) {
      ctx.drawImage(glyphCache.g6, glyphCache.g4X, glyphCache.g4Y, glyphCache.g4W, glyphCache.g4H);
    } else if (kind === '7' && glyphCache.g7) {
      ctx.drawImage(glyphCache.g7, glyphCache.g4X, glyphCache.g4Y, glyphCache.g4W, glyphCache.g4H);
    }
    ctx.globalAlpha = 1;
  }

  function drawAngelicPenAndStroke(penProgress, timeSec) {
    if (!ctx) return;
    const cx = yearLayout.xDigit4Center;
    const cy = yearLayout.centerY;
    const w = yearLayout.slot4W;
    const h = yearLayout.glyphH;
    const nib = sampleAngelicPenSeven(cx, cy, w, h, penProgress);

    // 1. Progressive calligraphic golden stroke laid down behind the angelic pen
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawStrokePath = () => {
      ctx.beginPath();
      ctx.moveTo(nib.sx, nib.sy);
      if (penProgress <= 0.38) {
        const steps = 12;
        for (let i = 1; i <= steps; i += 1) {
          const p = sampleQuadraticBezier(
            { x: nib.sx, y: nib.sy },
            { x: nib.ctrl1x, y: nib.ctrl1y },
            { x: nib.kx, y: nib.ky },
            (nib.u * i) / steps
          );
          ctx.lineTo(p.x, p.y);
        }
      } else {
        ctx.quadraticCurveTo(nib.ctrl1x, nib.ctrl1y, nib.kx, nib.ky);
        const steps = 14;
        for (let i = 1; i <= steps; i += 1) {
          const p = sampleQuadraticBezier(
            { x: nib.kx, y: nib.ky },
            { x: nib.ctrl2x, y: nib.ctrl2y },
            { x: nib.ex, y: nib.ey },
            (nib.u * i) / steps
          );
          ctx.lineTo(p.x, p.y);
        }
      }
    };

    const fadeOutInk = penProgress > 0.78 ? Math.max(0, 1 - (penProgress - 0.78) / 0.22) : 1;
    if (fadeOutInk > 0.01) {
      drawStrokePath();
      ctx.strokeStyle = `rgba(212, 175, 55, ${(0.55 * fadeOutInk).toFixed(3)})`;
      ctx.lineWidth = Math.max(12, yearLayout.fontPx * 0.13);
      ctx.stroke();

      drawStrokePath();
      ctx.strokeStyle = `rgba(250, 224, 150, ${(0.92 * fadeOutInk).toFixed(3)})`;
      ctx.lineWidth = Math.max(6, yearLayout.fontPx * 0.068);
      ctx.stroke();

      drawStrokePath();
      ctx.strokeStyle = `rgba(255, 253, 240, ${(0.98 * fadeOutInk).toFixed(3)})`;
      ctx.lineWidth = Math.max(2.5, yearLayout.fontPx * 0.026);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Smoothly reveal the matching unclipped metallic Cinzel "7" as the pen finishes writing
    const sevenAlpha = easeOutCubic((penProgress - 0.64) / 0.34);
    if (sevenAlpha > 0.01) {
      drawMetallicYearGlyph('7', sevenAlpha);
    }

    // 3. Draw the luminous Angelic Feather Quill Pen + Winged Halo at (nib.x, nib.y)
    const liftT = Math.max(0, Math.min(1, (phaseElapsed - 1.98) / 0.34));
    const liftAlpha = penProgress >= 1 ? 1 - easeOutCubic(liftT) : 1;
    if (liftAlpha <= 0.02) return;

    const scale = Math.max(0.72, Math.min(1.28, yearLayout.fontPx / 150));
    const liftY = penProgress >= 1 ? -easeOutCubic(liftT) * 44 : 0;

    ctx.save();
    ctx.translate(nib.x, nib.y + liftY);
    ctx.globalAlpha = liftAlpha;

    // Radiant star flare at the writing nib tip
    ctx.globalCompositeOperation = 'lighter';
    const flare = 54 * scale * (0.9 + 0.14 * Math.sin(timeSec * 16));
    ctx.drawImage(sprites.bloomGold, -flare * 0.5, -flare * 0.5, flare, flare);
    ctx.drawImage(sprites.sparkIvory, -14 * scale, -14 * scale, 28 * scale, 28 * scale);
    ctx.globalCompositeOperation = 'source-over';

    // Tilt quill gracefully at -38 deg so nib touches exact stroke point (0,0)
    const wobble = Math.sin(timeSec * 10) * 0.035;
    ctx.rotate(-0.66 + wobble);
    ctx.scale(scale, scale);

    // Pair of luminous angelic wing-arcs fanning behind the quill collar
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.bezierCurveTo(side * 18, -32, side * 46, -66, side * 54, -98);
      ctx.bezierCurveTo(side * 35, -85, side * 16, -58, side * 4, -30);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 250, 228, 0.34)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 228, 181, 0.92)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.quadraticCurveTo(side * 25, -62, side * 36, -84);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();

    // Feather quill plume with subtle antique-gold edge for crisp readability
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.bezierCurveTo(-13, -52, -11, -90, 6, -120);
    ctx.bezierCurveTo(19, -91, 15, -52, 2, -22);
    ctx.closePath();
    ctx.fillStyle = '#fffdf4';
    ctx.fill();
    ctx.strokeStyle = 'rgba(133, 98, 30, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Central golden quill spine
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(2, -62, 5, -115);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Metallic gold nib touching (0, 0)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-5.5, -18);
    ctx.lineTo(0, -24);
    ctx.lineTo(5.5, -18);
    ctx.closePath();
    ctx.fillStyle = '#fae4b5';
    ctx.fill();
    ctx.strokeStyle = '#715116';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.restore();
  }

  function renderFrame(dt, timeSec) {
    if (!ctx) return;
    ctx.clearRect(0, 0, viewW, viewH);

    // 1. Twinkling Starfield
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(timeSec * starSpeed[i] + starPhase[i]));
      ctx.globalAlpha = tw * 0.85;
      const sp =
        starTint[i] === 1
          ? sprites.sparkIvory
          : starTint[i] === 0
            ? sprites.sparkGold
            : sprites.sparkSilver;
      const sz = starSize[i];
      ctx.drawImage(sp, starX[i] - sz * 0.5, starY[i] - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;

    // 2. Curved Braided Fuse Wire (Ready & Fuse states)
    if (phase === 'ready' || phase === 'fuse') {
      drawFuseWire();
    }

    // 3. Soft Additive Blooms
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < MAX_BLOOMS; i += 1) {
      if (!bActive[i]) continue;
      blife[i] += dt;
      const t = blife[i] / bmax[i];
      if (t >= 1) {
        bActive[i] = 0;
        continue;
      }
      const easeOut = 1 - (1 - t) * (1 - t);
      const sz = bsize[i] + (bmaxSize[i] - bsize[i]) * easeOut;
      ctx.globalAlpha = (1 - t) * 0.75;
      ctx.drawImage(sprites.bloomGold, bx[i] - sz * 0.5, by[i] - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // 4. Smoke Puffs
    for (let i = 0; i < MAX_SMOKE; i += 1) {
      if (!sActive[i]) continue;
      slife[i] += dt;
      const t = slife[i] / smax[i];
      if (t >= 1) {
        sActive[i] = 0;
        continue;
      }
      sx[i] += svx[i] * dt;
      sy[i] += svy[i] * dt;
      svx[i] *= Math.exp(-1.1 * dt);
      svy[i] *= Math.exp(-0.7 * dt);
      const sz = ssize[i] * (1 + t * 2.1);
      ctx.globalAlpha = (1 - t) * (1 - t) * 0.72;
      const sp = swarm[i] ? sprites.smokeWarm : sprites.smokeCool;
      ctx.drawImage(sp, sx[i] - sz * 0.5, sy[i] - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;

    // 5. Sculpted Jewel-Gold "2026" -> Angelic Pen "2027" + Star Glints (silky eased crossfades, zero hard cuts)
    if (phase === 'morph2026') {
      const enterT = easeOutCubic((phaseElapsed - 0.2) / 0.56);
      const scaleSettle = 0.955 + 0.045 * enterT;
      drawYearShowcaseAtmosphere(timeSec, enterT, '6');
      if (enterT > 0.01) {
        if (scaleSettle < 0.999) {
          ctx.save();
          ctx.translate(viewW * 0.5, yearLayout.centerY);
          ctx.scale(scaleSettle, scaleSettle);
          ctx.translate(-viewW * 0.5, -yearLayout.centerY);
          drawMetallicYearGlyph('202', enterT);
          drawMetallicYearGlyph('6', enterT);
          ctx.restore();
        } else {
          drawMetallicYearGlyph('202', enterT);
          drawMetallicYearGlyph('6', enterT);
        }
      }
    } else if (phase === 'pen2027') {
      drawYearShowcaseAtmosphere(timeSec, 1, '7');
      drawMetallicYearGlyph('202', 1);

      const sixFade = 1 - easeInOutCubic(phaseElapsed / 0.52);
      if (sixFade > 0.01) {
        drawMetallicYearGlyph('6', sixFade);
      }

      const rawPen = Math.max(0, Math.min(1, (phaseElapsed - 0.22) / 1.76));
      const penProgress = easeInOutSine(rawPen);
      if (phaseElapsed >= 0.2) {
        drawAngelicPenAndStroke(penProgress, timeSec);
      }
    } else if (phase === 'hold2027') {
      const pop = phaseElapsed < 0.34 ? 1 + 0.022 * Math.sin((phaseElapsed / 0.34) * Math.PI) : 1;
      drawYearShowcaseAtmosphere(timeSec, 1, '7');
      if (pop !== 1) {
        ctx.save();
        ctx.translate(viewW * 0.5, yearLayout.centerY);
        ctx.scale(pop, pop);
        ctx.translate(-viewW * 0.5, -yearLayout.centerY);
        drawMetallicYearGlyph('202', 1);
        drawMetallicYearGlyph('7', 1);
        ctx.restore();
      } else {
        drawMetallicYearGlyph('202', 1);
        drawMetallicYearGlyph('7', 1);
      }
    } else if (phase === 'reveal' && phaseElapsed < 0.52) {
      // Silky 0.52s crossfade out as the greeting overlay glides into place
      const outT = easeOutCubic(phaseElapsed / 0.52);
      const fadeOut = 1 - outT;
      const driftScale = 1 + 0.045 * outT;
      drawYearShowcaseAtmosphere(timeSec, fadeOut, '7');
      if (fadeOut > 0.01) {
        ctx.save();
        ctx.translate(viewW * 0.5, yearLayout.centerY);
        ctx.scale(driftScale, driftScale);
        ctx.translate(-viewW * 0.5, -yearLayout.centerY);
        drawMetallicYearGlyph('202', fadeOut);
        drawMetallicYearGlyph('7', fadeOut);
        ctx.restore();
      }
    }

    // 6. Primary Rocket Explosion / Shimmering Particle Overlay
    if (
      phase === 'explode' ||
      phase === 'morph2026' ||
      phase === 'pen2027' ||
      phase === 'hold2027' ||
      phase === 'reveal'
    ) {
      ctx.globalCompositeOperation = 'lighter';
      const is202Locked = phase === 'morph2026' || phase === 'pen2027' || phase === 'hold2027';
      const isRightLocked =
        phase === 'morph2026' ||
        phase === 'hold2027' ||
        (phase === 'pen2027' && phaseElapsed >= 1.48);

      let lastFillKind = -1;
      for (let i = 0; i < MAX_PARTICLES; i += 1) {
        if (!pActive[i]) continue;
        const locked = i < SPLIT_202_INDEX ? is202Locked : isRightLocked;

        if (locked) {
          const dx = ptx[i] - px[i];
          const dy = pty[i] - py[i];
          pvx[i] += dx * 10.5 * dt;
          pvy[i] += dy * 10.5 * dt;
          const damp = Math.exp(-5.4 * dt);
          pvx[i] *= damp;
          pvy[i] *= damp;
          px[i] += pvx[i] * dt;
          py[i] += pvy[i] * dt;
        } else if (phase === 'explode' || phase === 'pen2027') {
          const damp = Math.exp(-1.5 * dt);
          pvx[i] *= damp;
          pvy[i] = pvy[i] * damp + 36 * dt;
          px[i] += pvx[i] * dt;
          py[i] += pvy[i] * dt;
        } else {
          // Gentle atmospheric fade & drift out during Reveal so greeting text pops clearly
          const damp = Math.exp(-0.9 * dt);
          pvx[i] *= damp;
          pvy[i] = pvy[i] * damp + 18 * dt;
          px[i] += pvx[i] * dt;
          py[i] += pvy[i] * dt;
          palpha[i] -= 0.55 * dt;
          if (palpha[i] <= 0.02) {
            pActive[i] = 0;
            continue;
          }
        }

        const twinkle = is202Locked
          ? 0.45 + 0.55 * Math.sin(timeSec * 8.5 + pseed[i])
          : 0.72 + 0.28 * Math.sin(timeSec * 6.0 + pseed[i]);
        const alpha = palpha[i] * twinkle * (is202Locked ? 0.62 : 1);
        if (alpha <= 0.02) continue;

        ctx.globalAlpha = alpha;
        const k = pkind[i];
        // Hybrid 120Hz draw with cached fillStyle: crisp stardust core + bloom sprite every 4th locked spark
        const dot = is202Locked ? 1.9 : 2.7;
        if (k !== lastFillKind) {
          lastFillKind = k;
          ctx.fillStyle = k === 1 ? '#fffdf4' : k === 2 ? '#fbbf24' : k === 3 ? '#e2e8f0' : '#fae4b5';
        }
        ctx.fillRect(px[i] - dot * 0.5, py[i] - dot * 0.5, dot, dot);

        if (is202Locked ? (i & 7) === 0 : (i & 1) === 0) {
          const sp =
            k === 0
              ? sprites.sparkGold
              : k === 1
                ? sprites.sparkIvory
                : k === 2
                  ? sprites.sparkAmber
                  : sprites.sparkSilver;
          const sz = is202Locked ? psize[i] * 0.56 : psize[i];
          ctx.drawImage(sp, px[i] - sz * 0.5, py[i] - sz * 0.5, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    // 7. Ambient / Fuse / Exhaust / Firework Sparks (batched line path for peak 120Hz speed!)
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    for (let i = 0; i < MAX_AMBIENT; i += 1) {
      if (!aActive[i]) continue;
      alife[i] += dt;
      const t = alife[i] / amax[i];
      if (t >= 1) {
        aActive[i] = 0;
        continue;
      }
      apx[i] = ax[i];
      apy[i] = ay[i];
      avy[i] += agrav[i] * dt;
      avx[i] *= Math.exp(-1.2 * dt);
      ax[i] += avx[i] * dt;
      ay[i] += avy[i] * dt;

      ctx.moveTo(apx[i], apy[i]);
      ctx.lineTo(ax[i], ay[i]);
    }
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#fae4b5';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    for (let i = 0; i < MAX_AMBIENT; i += 1) {
      if (!aActive[i]) continue;
      const fade = 1 - alife[i] / amax[i];
      const k = akind[i];
      const sp =
        k === 0
          ? sprites.sparkGold
          : k === 1
            ? sprites.sparkIvory
            : k === 2
              ? sprites.sparkAmber
              : sprites.sparkSilver;
      const sz = asize[i] * (0.55 + fade * 0.65);
      ctx.globalAlpha = fade;
      ctx.drawImage(sp, ax[i] - sz * 0.5, ay[i] - sz * 0.5, sz, sz);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawFuseWire() {
    if (!ctx) return;
    const startT = phase === 'fuse' ? fuseProgress : 0;
    const segments = 32;

    if (startT < 0.995) {
      ctx.save();
      ctx.lineCap = 'round';
      // Shadowed dark cord base
      ctx.beginPath();
      for (let i = 0; i <= segments; i += 1) {
        const u = startT + ((1 - startT) * i) / segments;
        const p = sampleQuadraticBezier(fuseP0, fuseP1, fuseP2, u);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = '#3b2416';
      ctx.lineWidth = 4.6;
      ctx.stroke();

      // Braided champagne sheen
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.restore();
    }

    // Active ember head on fuse wire
    if (phase === 'fuse') {
      const head = sampleQuadraticBezier(fuseP0, fuseP1, fuseP2, fuseProgress);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(sprites.sparkAmber, head.x - 18, head.y - 18, 36, 36);
      ctx.drawImage(sprites.sparkIvory, head.x - 10, head.y - 10, 20, 20);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // --- DRAGGABLE MATCHSTICK INTERACTION ---
  function onMatchPointerDown(e) {
    if (phase !== 'ready') return;
    e.preventDefault();
    isDraggingMatch = true;
    matchSpringing = false;
    matchPointerId = e.pointerId;
    matchstick.classList.add('dragging');
    matchstick.setPointerCapture(e.pointerId);
    matchDragOffset.x = matchPos.x - e.clientX;
    matchDragOffset.y = matchPos.y - e.clientY;
    applyMatchTransform();
  }

  function onMatchPointerMove(e) {
    if (!isDraggingMatch || e.pointerId !== matchPointerId) return;
    e.preventDefault();
    matchPos.x = Math.max(24, Math.min(viewW - 24, e.clientX + matchDragOffset.x));
    matchPos.y = Math.max(48, Math.min(viewH - 36, e.clientY + matchDragOffset.y));
    applyMatchTransform();

    const tip = getMatchFlameTip();
    const dist = Math.hypot(tip.x - fuseP0.x, tip.y - fuseP0.y);
    const snapRadius = isTouchDevice ? 86 : 68;
    const near = dist <= snapRadius;
    if (near !== matchNearFuse) {
      matchNearFuse = near;
      fuseHotspot.classList.toggle('snap-active', near);
    }
  }

  function onMatchPointerUp(e) {
    if (!isDraggingMatch || e.pointerId !== matchPointerId) return;
    isDraggingMatch = false;
    matchstick.classList.remove('dragging');
    try {
      matchstick.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }

    const tip = getMatchFlameTip();
    const dist = Math.hypot(tip.x - fuseP0.x, tip.y - fuseP0.y);
    const snapRadius = isTouchDevice ? 86 : 68;
    fuseHotspot.classList.remove('snap-active');

    if (dist <= snapRadius) {
      startLaunchSequence();
    } else {
      matchSpringing = true;
      applyMatchTransform();
    }
  }

  // --- DIALOG HELPERS (NATIVE <dialog> + FOCUS RESTORE + BACKDROP CLOSE) ---
  function openDialog(dlg, triggerEl) {
    lastTriggerEl = triggerEl || /** @type {HTMLElement | null} */ (document.activeElement);
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function closeDialog(dlg) {
    if (typeof dlg.close === 'function' && dlg.open) {
      dlg.close();
    } else {
      dlg.removeAttribute('open');
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  function wireBackdropClose(dlg) {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) {
        closeDialog(dlg);
      }
    });
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDialog(dlg);
    });
  }

  // --- STUDIO FORM LOGIC ---
  function syncCharCounts() {
    countFrom.textContent = `${inputFrom.value.length}/${MAX_NAME_LEN}`;
    countTo.textContent = `${inputTo.value.length}/${MAX_NAME_LEN}`;
    countMessage.textContent = `${inputMessage.value.length}/${MAX_MSG_LEN}`;
  }

  function syncMiniPreview() {
    const safeTo = sanitizeText(inputTo.value, MAX_NAME_LEN) || greeting.to || 'Friend';
    const safeFrom = sanitizeText(inputFrom.value, MAX_NAME_LEN) || greeting.from || 'Someone Special';
    miniPreviewText.innerHTML = '';
    miniPreviewText.append('Happy New Year, ');
    const strongTo = document.createElement('strong');
    strongTo.textContent = safeTo;
    miniPreviewText.append(strongTo);
    miniPreviewText.append(' — from ');
    const strongFrom = document.createElement('strong');
    strongFrom.textContent = safeFrom;
    miniPreviewText.append(strongFrom);
  }

  function clearFieldError(inputEl, errorEl) {
    inputEl.removeAttribute('aria-invalid');
    errorEl.textContent = '';
  }

  function syncSummaryErrorState() {
    const anyInvalid = studioForm.querySelector('[aria-invalid="true"]');
    if (!anyInvalid) {
      formSummaryError.textContent = '';
    }
  }

  function openStudio(triggerEl) {
    // Keep inputs clean if unpersonalized so users type effortlessly
    if (greeting.isPersonalized) {
      inputFrom.value = greeting.from;
      inputTo.value = greeting.to;
      inputMessage.value = greeting.message;
    }
    clearFieldError(inputFrom, errorFrom);
    clearFieldError(inputTo, errorTo);
    clearFieldError(inputMessage, errorMessage);
    formSummaryError.textContent = '';
    syncCharCounts();
    syncMiniPreview();
    openDialog(studioDialog, triggerEl);
  }

  studioForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = validateGreetingInput({
      from: inputFrom.value,
      to: inputTo.value,
      message: inputMessage.value,
    });

    clearFieldError(inputFrom, errorFrom);
    clearFieldError(inputTo, errorTo);
    clearFieldError(inputMessage, errorMessage);

    if (!res.valid) {
      if (res.errors.from) {
        inputFrom.setAttribute('aria-invalid', 'true');
        errorFrom.textContent = res.errors.from;
      }
      if (res.errors.to) {
        inputTo.setAttribute('aria-invalid', 'true');
        errorTo.textContent = res.errors.to;
      }
      if (res.errors.message) {
        inputMessage.setAttribute('aria-invalid', 'true');
        errorMessage.textContent = res.errors.message;
      }
      formSummaryError.textContent = 'Please check the highlighted fields above.';
      return;
    }

    greeting.from = res.data.from;
    greeting.to = res.data.to;
    greeting.message = res.data.message;
    greeting.isPersonalized = true;

    // Sync URL bar safely (skip on file:// origin restriction)
    const shareUrl = buildGreetingUrl(window.location.href, greeting);
    try {
      if (window.location.protocol !== 'file:') {
        window.history.replaceState(null, '', shareUrl);
      }
    } catch {
      // Ignore sandboxed history errors
    }

    applyGreetingToDOM();
    closeDialog(studioDialog);
    resetSceneToReady();
    showToast(`Rocket ready for ${greeting.to}! Drag the match or tap Light the Fuse.`);
  });

  inputFrom.addEventListener('input', () => {
    clearFieldError(inputFrom, errorFrom);
    syncCharCounts();
    syncMiniPreview();
    syncSummaryErrorState();
  });

  inputTo.addEventListener('input', () => {
    clearFieldError(inputTo, errorTo);
    syncCharCounts();
    syncMiniPreview();
    syncSummaryErrorState();
  });

  inputMessage.addEventListener('input', () => {
    clearFieldError(inputMessage, errorMessage);
    syncCharCounts();
    syncSummaryErrorState();
    for (const btn of tplButtons) {
      btn.classList.toggle('active', btn.dataset.tpl === inputMessage.value.trim());
    }
  });

  for (const btn of tplButtons) {
    btn.addEventListener('click', () => {
      inputMessage.value = btn.dataset.tpl || '';
      clearFieldError(inputMessage, errorMessage);
      syncCharCounts();
      syncSummaryErrorState();
      for (const b of tplButtons) b.classList.remove('active');
      btn.classList.add('active');
    });
  }

  // --- SHARE DIALOG & KEEPSAKE PNG POSTER ---
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        showToast(successMsg);
        return true;
      }
    } catch {
      // Fall through
    }
    showToast('Press Ctrl+C / Cmd+C to copy the link.');
    return false;
  }

  function openShare(triggerEl) {
    const shareUrl = buildGreetingUrl(window.location.href, greeting);
    shareUrlInput.value = shareUrl;
    openDialog(shareDialog, triggerEl);
  }

  function openExternalWindow(url) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function wireShareActions() {
    btnCopyLink.addEventListener('click', () => {
      copyText(shareUrlInput.value, 'Greeting link copied!');
    });

    shareButtons.whatsapp.addEventListener('click', () => {
      const urls = buildSocialShareUrls(shareUrlInput.value, greeting);
      openExternalWindow(urls.whatsapp);
    });
    shareButtons.facebook.addEventListener('click', () => {
      const urls = buildSocialShareUrls(shareUrlInput.value, greeting);
      openExternalWindow(urls.facebook);
    });
    shareButtons.telegram.addEventListener('click', () => {
      const urls = buildSocialShareUrls(shareUrlInput.value, greeting);
      openExternalWindow(urls.telegram);
    });
    shareButtons.twitter.addEventListener('click', () => {
      const urls = buildSocialShareUrls(shareUrlInput.value, greeting);
      openExternalWindow(urls.twitter);
    });
    shareButtons.reddit.addEventListener('click', () => {
      const urls = buildSocialShareUrls(shareUrlInput.value, greeting);
      openExternalWindow(urls.reddit);
    });
    shareButtons.messenger.addEventListener('click', async () => {
      await copyText(shareUrlInput.value, 'Link copied for Messenger!');
      if (isTouchDevice) {
        const urls = buildSocialShareUrls(shareUrlInput.value, greeting);
        window.location.href = urls.messengerDeepLink;
      }
    });
    shareButtons.instagram.addEventListener('click', () => {
      copyText(shareUrlInput.value, 'Link copied — paste in your Instagram story or bio, or download Poster PNG.');
    });
    shareButtons.tiktok.addEventListener('click', () => {
      copyText(shareUrlInput.value, 'Link copied — paste in TikTok bio or comments, or download Poster PNG.');
    });

    btnNativeShare.addEventListener('click', async () => {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: 'New Year 2027 — Rocket Launch',
            text: `${greeting.to}, ${greeting.from} sent you a New Year 2027 rocket celebration!`,
            url: shareUrlInput.value,
          });
        } catch {
          // User dismissed share sheet
        }
      } else {
        copyText(shareUrlInput.value, 'Device sharing unavailable — link copied instead.');
      }
    });

    btnDownloadPoster.addEventListener('click', downloadKeepsakePoster);
  }

  async function downloadKeepsakePoster() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const pw = 1080;
    const ph = 1350;
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const pctx = c.getContext('2d');
    if (!pctx) return;

    // Deep night backdrop
    const bg = pctx.createRadialGradient(pw / 2, ph * 0.42, 40, pw / 2, ph * 0.5, ph * 0.72);
    bg.addColorStop(0, '#16294e');
    bg.addColorStop(0.5, '#070e20');
    bg.addColorStop(1, '#020408');
    pctx.fillStyle = bg;
    pctx.fillRect(0, 0, pw, ph);

    // Subtle double gold border frame
    pctx.strokeStyle = 'rgba(212,175,55,0.55)';
    pctx.lineWidth = 3;
    pctx.strokeRect(44, 44, pw - 88, ph - 88);
    pctx.strokeStyle = 'rgba(250,228,181,0.28)';
    pctx.lineWidth = 1;
    pctx.strokeRect(58, 58, pw - 116, ph - 116);

    // Starburst sparkles
    for (let i = 0; i < 65; i += 1) {
      const sx0 = 80 + Math.random() * (pw - 160);
      const sy0 = 80 + Math.random() * (ph - 220);
      const sr = 1 + Math.random() * 2.8;
      pctx.fillStyle = Math.random() < 0.5 ? 'rgba(250,228,181,0.75)' : 'rgba(255,255,255,0.6)';
      pctx.beginPath();
      pctx.arc(sx0, sy0, sr, 0, Math.PI * 2);
      pctx.fill();
    }

    // Golden 2027 emblem
    pctx.textAlign = 'center';
    pctx.fillStyle = '#fae4b5';
    pctx.font = '600 32px "Cinzel", Georgia, serif';
    pctx.fillText('MIDNIGHT CELEBRATION', pw / 2, 230);

    const yearGrad = pctx.createLinearGradient(pw * 0.25, 0, pw * 0.75, 0);
    yearGrad.addColorStop(0, '#fffdf4');
    yearGrad.addColorStop(0.5, '#fae4b5');
    yearGrad.addColorStop(1, '#d4af37');
    pctx.fillStyle = yearGrad;
    pctx.font = '800 184px "Cinzel", Georgia, serif';
    pctx.fillText('2027', pw / 2, 420);

    pctx.fillStyle = '#f3e5c8';
    pctx.font = 'italic 700 66px "Cormorant Garamond", Georgia, serif';
    pctx.fillText('Happy New Year,', pw / 2, 560);

    // Auto-scale recipient name so long names never clip
    let nameSize = 112;
    while (nameSize > 46) {
      pctx.font = `700 ${nameSize}px "Cinzel", Georgia, serif`;
      if (pctx.measureText(greeting.to).width <= pw - 180) break;
      nameSize -= 4;
    }
    pctx.fillStyle = yearGrad;
    pctx.fillText(greeting.to, pw / 2, 680);

    pctx.fillStyle = '#fae4b5';
    pctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
    pctx.fillText(`from ${greeting.from}`, pw / 2, 760);

    // Divider rule
    pctx.strokeStyle = 'rgba(212,175,55,0.6)';
    pctx.lineWidth = 2;
    pctx.beginPath();
    pctx.moveTo(pw * 0.34, 830);
    pctx.lineTo(pw * 0.66, 830);
    pctx.stroke();

    // Wrapped personal wish
    pctx.fillStyle = '#e2e8f0';
    pctx.font = 'italic 500 42px "Cormorant Garamond", Georgia, serif';
    const lines = wrapCanvasText((s) => pctx.measureText(s).width, greeting.message, pw - 210);
    lines.slice(0, 5).forEach((line, idx) => {
      pctx.fillText(line, pw / 2, 920 + idx * 58);
    });

    pctx.fillStyle = 'rgba(250,228,181,0.65)';
    pctx.font = '600 22px "Cinzel", Georgia, serif';
    pctx.fillText('NEW YEAR 2027 ROCKET LAUNCH', pw / 2, ph - 98);

    const a = document.createElement('a');
    a.download = `happy-new-year-2027-${greeting.to.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'greeting'}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    showToast('Keepsake Poster PNG downloaded!');
  }

  // --- OPEN SHARED LINK MODAL ---
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = parseGreetingLink(modalLinkInput.value);
    if (!res.ok) {
      modalLinkInput.setAttribute('aria-invalid', 'true');
      modalError.textContent = res.error;
      return;
    }
    modalLinkInput.removeAttribute('aria-invalid');
    modalError.textContent = '';

    greeting.to = res.data.to;
    greeting.from = res.data.from;
    greeting.message = res.data.message;
    greeting.isPersonalized = true;
    applyGreetingToDOM();
    closeDialog(openModal);
    resetSceneToReady();
    showToast(`Loaded rocket from ${greeting.from} for ${greeting.to}!`);
  });

  modalLinkInput.addEventListener('input', () => {
    modalLinkInput.removeAttribute('aria-invalid');
    modalError.textContent = '';
  });

  // --- FULLSCREEN TOGGLE ---
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        showToast('Fullscreen is unavailable in this browser window.');
      });
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement);
    hudFullscreen.dataset.fullscreen = String(active);
    hudFullscreen.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
  });

  // --- TOAST ---
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 3200);
  }

  // --- EVENT WIRING ---
  populateSkylineWindows();

  // Check URL query parameters on boot
  if (window.location.search && window.location.search.length > 1) {
    const parsed = parseGreetingLink(window.location.search);
    if (parsed.ok) {
      greeting.to = parsed.data.to;
      greeting.from = parsed.data.from;
      greeting.message = parsed.data.message;
      greeting.isPersonalized = true;
    } else {
      showToast('That shared link looked incomplete — loaded the default 2027 rocket.');
    }
  }

  applyGreetingToDOM();
  updateStageLayout();

  // Matchstick & Fuse Controls
  matchstick.addEventListener('pointerdown', onMatchPointerDown);
  window.addEventListener('pointermove', onMatchPointerMove, { passive: false });
  window.addEventListener('pointerup', onMatchPointerUp);
  window.addEventListener('pointercancel', onMatchPointerUp);
  matchstick.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startLaunchSequence();
    }
  });

  fuseHotspot.addEventListener('click', startLaunchSequence);
  btnLightFuse.addEventListener('click', startLaunchSequence);

  // Header Controls
  hudReplay.addEventListener('click', replaySequence);
  hudAudio.addEventListener('click', () => audio.toggle());
  hudFullscreen.addEventListener('click', toggleFullscreen);

  // Bottom Bar & Reveal Controls
  btnOpenStudio.addEventListener('click', () => openStudio(btnOpenStudio));
  btnOpenLinkModal.addEventListener('click', () => {
    modalLinkInput.value = '';
    modalLinkInput.removeAttribute('aria-invalid');
    modalError.textContent = '';
    openDialog(openModal, btnOpenLinkModal);
  });

  btnRevealShare.addEventListener('click', () => openShare(btnRevealShare));
  btnRevealReplay.addEventListener('click', replaySequence);
  btnRevealCreate.addEventListener('click', () => openStudio(btnRevealCreate));

  // Dialog Close Controls
  btnStudioClose.addEventListener('click', () => closeDialog(studioDialog));
  btnStudioCancel.addEventListener('click', () => closeDialog(studioDialog));
  btnShareClose.addEventListener('click', () => closeDialog(shareDialog));
  btnShareDone.addEventListener('click', () => closeDialog(shareDialog));
  btnModalClose.addEventListener('click', () => closeDialog(openModal));
  btnModalCancel.addEventListener('click', () => closeDialog(openModal));

  wireBackdropClose(studioDialog);
  wireBackdropClose(shareDialog);
  wireBackdropClose(openModal);
  wireShareActions();

  // Interactive celebratory fireworks on sky tap during reveal
  window.addEventListener('pointerdown', (e) => {
    if (phase !== 'reveal') return;
    if (e.target instanceof Element && e.target.closest('button, dialog, a, input, textarea')) {
      return;
    }
    triggerAmbientFirework(e.clientX, e.clientY, prefersReducedMotion ? 16 : 44);
  });

  // Resize debounce & visibility pause
  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    window.cancelAnimationFrame(resizeRaf);
    resizeRaf = window.requestAnimationFrame(updateStageLayout);
  });

  document.addEventListener('visibilitychange', () => {
    pageHidden = document.hidden;
    if (pageHidden) {
      hiddenAtMs = performance.now();
    } else {
      const now = performance.now();
      if (hiddenAtMs > 0) {
        phaseStartMs += now - hiddenAtMs;
        hiddenAtMs = 0;
      }
      lastFrameMs = now;
    }
  });

  // Resample 2026->2027 particle coordinates once display webfonts load
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      rebuildYearTargets();
    });
  }

  // Start uncapped native requestAnimationFrame loop (120Hz+ ready)
  window.requestAnimationFrame(tick);
}
