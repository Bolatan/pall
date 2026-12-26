const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const heroPages = [
  'app/page.tsx',
  'app/palace/palace-client.tsx',
  'app/community/page.tsx',
  'app/chiefs/page.tsx',
  'app/heritage/page.tsx',
  'app/development/page.tsx',
  'app/marketplace/page.tsx',
  'app/roles/page.tsx',
  'app/contact/contact-client.tsx',
];

for (const page of heroPages) {
  const hero = read(page).match(/<section className="hero-section[^"]*">[\s\S]*?<\/section>/)?.[0];
  assert.ok(hero, `${page} should have a themed hero`);
  assert.match(hero, /<HeroBackdrop\s/);
  assert.match(hero, /text-white/);
  assert.doesNotMatch(hero, /to-background|from-background|bg-gradient-to-b/);
}

const css = read('app/globals.css');
const overlay = css.match(/\.hero-overlay\s*\{([\s\S]*?)\}/)?.[1];
assert.ok(overlay, 'The shared overlay must be defined');

// A white photo pixel is the worst-case background for white copy.
// Calculate WCAG-style relative luminance after the green overlay's alpha blend.
const linearize = channel => {
  const srgb = channel / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) => 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
const stops = [...overlay.matchAll(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g)];
assert.ok(stops.length >= 2, 'The overlay must have gradient stops');
for (const [, r, g, b, alpha] of stops) {
  const a = Number(alpha);
  const background = [r, g, b].map(channel => Number(channel) * a + 255 * (1 - a));
  assert.ok(1.05 / (luminance(background) + 0.05) >= 4.5, 'White hero text requires at least 4.5:1 contrast');
}

const layout = read('app/layout.tsx');
for (const weight of [400, 500, 600, 700]) {
  assert.ok(layout.includes(`@fontsource/poppins/latin-${weight}.css`));
  assert.ok(layout.includes(`@fontsource/poppins/latin-ext-${weight}.css`));
  assert.ok(layout.includes(`@fontsource/noto-sans/vietnamese-${weight}.css`), 'Provide Yoruba dot-below glyph fallback');
}
assert.match(css, /--font-family-sans:\s*"Poppins",\s*"Noto Sans"/);
for (const family of ['sans', 'display', 'body']) {
  assert.ok(read('tailwind.config.ts').includes(`${family}: ['var(--font-family-sans)']`));
}

console.log('Hero overlay and Poppins checks passed for all nine image-backed pages.');
