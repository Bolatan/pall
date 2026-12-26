const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Load the theme's TypeScript-only data in Node without changing runtime dependencies.
require.extensions['.ts'] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  module._compile(code, filename);
};

const { siteConfig, quarters, royalLineage, palaceStatements, heritageItems, campaigns } = require('../lib/data.ts');
const { translations } = require('../lib/i18n.ts');
const { initialNewsItems, initialEventItems, initialChiefs } = require('../lib/community-store.ts');
const { initialVendors, initialProducts, initialTours, initialSacredLandmarks } = require('../lib/marketplace-store.ts');

assert.equal(siteConfig.name, 'Ile-Ife Community');
assert.match(siteConfig.address, /Ile-Ife, Osun State/);
assert.deepEqual(quarters.map(q => q.id), ['iremo', 'okerewe', 'moore', 'ilode', 'ilare']);
assert.match(royalLineage.find(entry => entry.isCurrent).name, /Adeyeye Enitan Ogunwusi/);
assert.deepEqual(Object.keys(translations.en).sort(), Object.keys(translations.yo).sort());
assert.match(translations.en['home.hero.title'], /Ile-Ife/);
assert.match(translations.yo['home.hero.title'], /Ilé-Ifẹ̀/);
assert.equal(palaceStatements.length, 0);
assert.equal(initialChiefs.length, 0);
assert.ok(initialEventItems.every(event => event.title.en.startsWith('Demo:')));
assert.ok(campaigns.every(campaign => campaign.title.en.startsWith('Demo:') && campaign.raisedAmount === 0));
assert.ok(initialProducts.every(product => initialVendors.some(vendor => vendor.id === product.vendorId)));
assert.ok(initialTours.every(tour => tour.title.en.startsWith('Demo:')));
assert.ok(initialSacredLandmarks.every(l => l.coordinates.lat > 7 && l.coordinates.lng > 4));
assert.doesNotMatch(JSON.stringify([translations, heritageItems, initialNewsItems, initialEventItems, initialSacredLandmarks]), /Ikorodu|Ayangburen|Shotobi|Odun Oga/i);
console.log('Ile-Ife theme smoke checks passed.');
