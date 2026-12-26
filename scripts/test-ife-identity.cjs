const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
require.extensions['.ts'] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  module._compile(code, filename);
};
const { ifeImages, ifeImageCredits } = require('../lib/ife-theme.ts');
const { translations } = require('../lib/i18n.ts');
for (const [name, url] of Object.entries(ifeImages)) {
  assert.match(url, /^\/ife\/[\w-]+\.webp$/);
  const bytes = fs.readFileSync(path.join(root, 'public', url));
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  assert.ok(ifeImageCredits.some(credit => credit.image === url && credit.author && credit.source.startsWith('https://commons.wikimedia.org/') && credit.licenseUrl), 'Missing credit for ' + name);
}
assert.equal(ifeImageCredits.length, Object.keys(ifeImages).length);
const home = read('app/page.tsx');
for (const key of ['oduduwa', 'oranmiyan', 'olojo', 'oau']) {
  assert.ok(home.includes('ifeImages.' + key), 'Missing local landmark ' + key);
  for (const language of ['en', 'yo']) assert.ok(translations[language]['home.places.' + key]);
}
assert.ok(home.includes('Ẹ káàbọ̀ sí Ilé-Ifẹ̀') && home.includes('quarters.map'));
assert.match(read('app/globals.css'), /font-size:\s*103\.125%/);
assert.match(read('components/site-header.tsx'), /<IfeWordmark/);
assert.match(read('components/site-footer.tsx'), /ifeImageCredits\.map/);
const pages = ['app/page.tsx', 'app/palace/palace-client.tsx', 'app/community/page.tsx', 'app/chiefs/page.tsx', 'app/heritage/page.tsx', 'app/development/page.tsx', 'app/marketplace/page.tsx', 'app/roles/page.tsx', 'app/contact/contact-client.tsx'];
for (const p of pages) assert.match(read(p), /<HeroBackdrop src=\{ifeImages\.(\w+)\}/);
console.log('Ile-Ife local image, branding, translation, and font-size checks passed.');
