import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MESSAGE,
  MAX_NAME_LEN,
  MAX_MSG_LEN,
  sanitizeText,
  validateGreetingInput,
  parseGreetingLink,
  buildGreetingUrl,
  wrapCanvasText,
  buildSocialShareUrls,
  computeAscentKinematics,
  sampleQuadraticBezier,
  sampleAngelicPenSeven,
  easeOutCubic,
  easeInOutCubic,
  easeInOutSine,
} from '../script.js';

test('sanitizeText trims, removes control chars, collapses spaces, and clamps length', () => {
  assert.equal(sanitizeText('  Rahul\n\tDas  ', 40), 'Rahul Das');
  assert.equal(sanitizeText('a'.repeat(80), MAX_NAME_LEN).length, MAX_NAME_LEN);
  assert.equal(sanitizeText(null, 20), '');
});

test('validateGreetingInput enforces sender and recipient requirements', () => {
  const empty = validateGreetingInput({ from: '', to: '', message: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.from);
  assert.ok(empty.errors.to);

  const short = validateGreetingInput({ from: 'A', to: 'B', message: 'Hi' });
  assert.equal(short.valid, false);
  assert.ok(short.errors.from);
  assert.ok(short.errors.to);

  const valid = validateGreetingInput({
    from: 'Prosanto',
    to: 'Rahul',
    message: '',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.from, 'Prosanto');
  assert.equal(valid.data.to, 'Rahul');
  assert.equal(valid.data.message, DEFAULT_MESSAGE);
});

test('buildGreetingUrl and parseGreetingLink round-trip Unicode and punctuation safely', () => {
  const built = buildGreetingUrl('https://celebrate.example.com/2027/index.html?old=1', {
    from: 'Prosanto',
    to: 'Rahul & Friends',
    message: 'Wishing peace, joy & wonder in 2027! ✨',
  });
  assert.ok(built.startsWith('https://celebrate.example.com/2027/index.html?'));
  assert.ok(!built.includes('old=1'));

  const parsed = parseGreetingLink(built);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.from, 'Prosanto');
  assert.equal(parsed.data.to, 'Rahul & Friends');
  assert.equal(parsed.data.message, 'Wishing peace, joy & wonder in 2027! ✨');
});

test('buildGreetingUrl falls back cleanly for file:// URLs', () => {
  const built = buildGreetingUrl('file:///Users/demo/index.html', {
    from: 'Prosanto',
    to: 'Rahul',
    message: 'Happy 2027!',
  });
  assert.ok(built.startsWith('?'));
  const parsed = parseGreetingLink(built);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.to, 'Rahul');
});

test('parseGreetingLink rejects invalid or empty inputs gracefully', () => {
  assert.equal(parseGreetingLink('').ok, false);
  assert.equal(parseGreetingLink('not a valid link at all').ok, false);
  assert.equal(parseGreetingLink('https://example.com/?foo=bar').ok, false);
  assert.equal(parseGreetingLink('?to=   &from=   &message=  ').ok, false);
});

test('parseGreetingLink clamps oversized message values', () => {
  const longMsg = 'w'.repeat(400);
  const parsed = parseGreetingLink(`?to=Maya&from=Arjun&message=${longMsg}`);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.message.length, MAX_MSG_LEN);
});

test('buildSocialShareUrls encodes sharing intents cleanly', () => {
  const urls = buildSocialShareUrls('https://example.com/?to=Rahul&from=Prosanto', {
    from: 'Prosanto',
    to: 'Rahul',
  });
  assert.ok(urls.whatsapp.startsWith('https://wa.me/?text='));
  assert.ok(urls.facebook.startsWith('https://www.facebook.com/sharer/sharer.php?u='));
  assert.ok(urls.telegram.startsWith('https://t.me/share/url?url='));
  assert.ok(urls.twitter.startsWith('https://twitter.com/intent/tweet?'));
  assert.ok(urls.reddit.startsWith('https://www.reddit.com/submit?url='));
});

test('wrapCanvasText wraps long phrases within width budget', () => {
  const lines = wrapCanvasText(
    (s) => s.length * 10,
    'May 2027 bring happiness success peace and memories',
    160
  );
  assert.ok(lines.length >= 3);
  for (const line of lines) {
    assert.ok(line.length * 10 <= 160);
  }
});

test('computeAscentKinematics accelerates monotonically from pad to apex', () => {
  const start = computeAscentKinematics(0, 2, 600);
  const mid = computeAscentKinematics(1, 2, 600);
  const end = computeAscentKinematics(2, 2, 600);
  assert.equal(start.yOffset, 0);
  assert.equal(start.scale, 1);
  assert.ok(mid.yOffset < -50 && mid.yOffset > -300);
  assert.equal(end.yOffset, -600);
  assert.ok(end.velocityFactor > mid.velocityFactor);
  assert.ok(mid.velocityFactor > start.velocityFactor);
});

test('sampleQuadraticBezier returns exact endpoints, curved midpoint, and clamps out-of-range t', () => {
  const p0 = { x: 100, y: 50 };
  const p1 = { x: 50, y: 120 };
  const p2 = { x: 0, y: 50 };

  const start = sampleQuadraticBezier(p0, p1, p2, 0);
  const mid = sampleQuadraticBezier(p0, p1, p2, 0.5);
  const end = sampleQuadraticBezier(p0, p1, p2, 1);
  const clampedLow = sampleQuadraticBezier(p0, p1, p2, -0.5);
  const clampedHigh = sampleQuadraticBezier(p0, p1, p2, 1.5);

  assert.equal(start.x, 100);
  assert.equal(start.y, 50);
  assert.equal(mid.x, 50);
  assert.equal(mid.y, 85);
  assert.equal(end.x, 0);
  assert.equal(end.y, 50);
  assert.equal(clampedLow.x, 100);
  assert.equal(clampedHigh.x, 0);
});

test('sampleAngelicPenSeven traces crossbar then diagonal downstroke and clamps progress', () => {
  const start = sampleAngelicPenSeven(500, 300, 100, 100, 0);
  const knee = sampleAngelicPenSeven(500, 300, 100, 100, 0.38);
  const end = sampleAngelicPenSeven(500, 300, 100, 100, 1);
  const over = sampleAngelicPenSeven(500, 300, 100, 100, 1.4);

  assert.equal(start.phase, 1);
  assert.ok(start.x < 500 && start.y < 300);
  assert.ok(knee.x > 500 && knee.y < 300);
  assert.equal(end.phase, 2);
  assert.ok(end.x < 500 && end.y > 300);
  assert.equal(over.x, end.x);
  assert.equal(over.y, end.y);
});

test('easing helpers clamp bounds, stay monotonic, and ease smoothly at endpoints', () => {
  assert.equal(easeOutCubic(-0.2), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(1.5), 1);
  assert.ok(easeOutCubic(0.5) > 0.5);

  assert.equal(easeInOutCubic(-1), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(2), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25);
  assert.ok(easeInOutCubic(0.75) > 0.75);

  assert.equal(easeInOutSine(-0.5), 0);
  assert.ok(Math.abs(easeInOutSine(0.5) - 0.5) < 1e-9);
  assert.equal(easeInOutSine(1.5), 1);
  assert.ok(easeInOutSine(0.25) < 0.25);
  assert.ok(easeInOutSine(0.75) > 0.75);
});


