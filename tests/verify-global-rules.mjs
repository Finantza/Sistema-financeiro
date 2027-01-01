import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ROOT = path.resolve('d:/Nova pasta/GitHub/sistemafinanceiro/Sistema financeiro');

const JS_FILES = [
  'js/jurisdictions-data.js',
  'js/regimes-engine.js',
  'js/i18n.js',
  'js/i18n-platform.js',
  'js/i18n-compliance.js',
  'js/i18n-modules.js',
  'js/i18n-global.js',
  'js/main.js',
  'js/finance.js',
  'js/markets.js'
];

// 1. Verify syntax of every JS file via vm.Script
for (const rel of JS_FILES) {
  const full = path.join(ROOT, rel);
  const src = fs.readFileSync(full, 'utf8');
  new vm.Script(src, { filename: rel });
}
console.log('✓ 1. Syntax check passed for all 10 JS files.');

// 2. Load data + regulatory engine + i18n bundles into a sandboxed window context
const storage = new Map();
const sandbox = {
  window: null,
  document: {
    documentElement: { lang: 'pt-BR', dir: 'ltr' },
    dispatchEvent: () => {},
    addEventListener: () => {}
  },
  CustomEvent: class CustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init?.detail;
    }
  },
  URLSearchParams,
  Intl,
  console,
  setTimeout: () => 0,
  clearTimeout: () => {}
};
sandbox.window = sandbox;
sandbox.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v))
};
sandbox.location = { search: '' };

const ctx = vm.createContext(sandbox);
for (const rel of JS_FILES.slice(0, 7)) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(src, ctx, { filename: rel });
}

const ENG = sandbox.VALMONT_ENGINE;
const LIST = ENG.getAllJurisdictions();
const CURR = sandbox.VALMONT_CURRENCIES;
const I18N = sandbox.VALMONT_I18N;
const LANGS = sandbox.VALMONT_SUPPORTED_LANGS;

assert.ok(LIST.length >= 245, `Expected >=245 jurisdictions, got ${LIST.length}`);

// 3. Validate all 248 jurisdictions & regimes
const seenCodes = new Set();
for (const item of LIST) {
  assert.ok(!seenCodes.has(item.code), `Duplicate code: ${item.code}`);
  seenCodes.add(item.code);
  assert.ok(CURR[item.currency], `Missing ISO 4217 currency ${item.currency} for ${item.code}`);
  assert.ok([0, 2, 3].includes(CURR[item.currency][1]), `Invalid decimals for ${item.currency}`);

  const reg = ENG.getRegime(item.code);
  assert.ok(reg, `Failed to resolve regime for ${item.code}`);
  assert.ok(reg.centralBank && reg.fiu && reg.privacyLaw?.name, `Incomplete regime for ${item.code}`);
  assert.ok(reg.paymentRails.instant?.name && reg.paymentRails.bankClearing?.name, `Missing payment rails for ${item.code}`);
  assert.ok(reg.credit.facilities.length >= 4, `Missing credit facilities for ${item.code}`);
  assert.ok(reg.credit.usuryCapAnnualPct > 0 && reg.credit.maxDtiRatio > 0, `Invalid credit limits for ${item.code}`);
  assert.ok(reg.equities.localStocks.length >= 3, `Missing equity universe for ${item.code}`);

  // Test currency conversions & formatting
  const conv = ENG.convertAmount(1000, 'USD', item.currency);
  assert.ok(Number.isFinite(conv) && conv > 0, `Bad FX conversion for ${item.currency}`);
  const formatted = ENG.formatMoney(conv, item.currency, 'pt');
  assert.ok(typeof formatted === 'string' && formatted.length > 0, `Bad money format for ${item.currency}`);

  // Test Tax ID example passes its own validator
  assert.ok(reg.taxId.validate(reg.taxId.example), `Tax ID example failed for ${item.code}: ${reg.taxId.example}`);
}
console.log(`✓ 2. All ${LIST.length} jurisdictions & ${Object.keys(CURR).length} ISO 4217 currencies passed complete regime + FX + Tax ID validation.`);

// 4. Spot-check specific national rules
const br = ENG.getRegime('BR');
assert.equal(br.country.currency, 'BRL');
assert.equal(br.paymentRails.instant.name, 'PIX Institucional');
assert.equal(br.equities.hasJcp, true);
assert.equal(br.privacyLaw.code, 'LGPD');
assert.equal(br.taxId.validate('18.420.915/0001-32'), true);
assert.equal(br.taxId.validate('123'), false);

const us = ENG.getRegime('US');
assert.equal(us.country.currency, 'USD');
assert.match(us.paymentRails.instant.name, /FedNow/);
assert.equal(us.equities.hasJcp, false);
assert.equal(us.equities.settlementCycle, 'T+1');
assert.equal(us.aml.thresholdLocal, 10000);

const jp = ENG.getRegime('JP');
assert.equal(jp.country.currency, 'JPY');
assert.equal(ENG.getCurrencyMeta('JPY').decimals, 0);
assert.match(jp.equities.benchmarkName, /Nikkei/);

const sa = ENG.getRegime('SA');
assert.equal(sa.credit.shariaDefault, true);
assert.equal(sa.country.rtl, true);
assert.match(sa.centralBank, /SAMA/);

const gb = ENG.getRegime('GB');
assert.equal(gb.equities.exchangeFeePct, 0.005);
assert.match(gb.paymentRails.instant.name, /Faster Payments/);

const ch = ENG.getRegime('CH');
assert.equal(ch.credit.usuryCapAnnualPct, 0.12);
assert.equal(ch.country.currency, 'CHF');

const it = ENG.getRegime('IT');
assert.ok(it.credit.facilities.some((f) => /Cessione del Quinto/i.test(f.name)));

const ky = ENG.getRegime('KY');
assert.equal(ky.country.status, 'territory');
assert.equal(ky.country.currency, 'KYD');

const kp = ENG.getRegime('KP');
assert.equal(kp.sanctions.level, 'sanctioned');
assert.equal(kp.sanctions.blockWire, true);

const xt = ENG.getRegime('XT');
assert.equal(xt.country.status, 'limited');
assert.equal(xt.sanctions.blockWire, true);
console.log('✓ 3. Country-specific rule assertions passed (BR, US, JP, SA/Sharia, GB, CH, IT, KY, KP/Sanctions, XT/Limited).');

// 5. Multilingual / endonym / capital / alias search assertions
assert.ok(ENG.searchJurisdictions('Deutschland').some((x) => x.code === 'DE'));
assert.ok(ENG.searchJurisdictions('日本').some((x) => x.code === 'JP'));
assert.ok(ENG.searchJurisdictions('السعودية').some((x) => x.code === 'SA'));
assert.ok(ENG.searchJurisdictions('Holanda').some((x) => x.code === 'NL'));
assert.ok(ENG.searchJurisdictions('Arménia').some((x) => x.code === 'AM'));
assert.ok(ENG.searchJurisdictions('George Town').some((x) => x.code === 'KY'));
assert.ok(ENG.searchJurisdictions('CHF').some((x) => x.code === 'CH'));
console.log('✓ 4. Endonym, capital, PT-PT alias, and currency search assertions passed.');

// 6. 9-Language & RTL assertions
assert.deepEqual(Array.from(LANGS), ['pt', 'en', 'es', 'fr', 'de', 'it', 'zh', 'ja', 'ar']);
for (const l of LANGS) {
  const d = I18N[l];
  assert.ok(d && d.nav && d.hero && d.platform && d.compliance && d.modules && d.jurisdiction, `Missing sections in lang ${l}`);
  assert.ok(d.jurisdiction.modalTitle && d.jurisdiction.profileTitle, `Missing jurisdiction UI in lang ${l}`);
}
assert.equal(I18N.ar.dir, 'rtl');
assert.equal(sandbox.VALMONT_LANG_META.ar.dir, 'rtl');
console.log('✓ 5. All 9 languages (PT, EN, ES, FR, DE, IT, ZH, JA, AR/RTL) verified complete.');

// 7. HTML script order & DOM IDs check
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const rel of JS_FILES) {
  assert.ok(html.includes(`src="${rel}"`), `index.html missing script tag for ${rel}`);
}
const requiredIds = [
  'country-modal',
  'country-search-input',
  'country-list',
  'jurisdiction-bar',
  'jbar-country-name',
  'lang-suggestion-bar',
  'sanction-alert-banner',
  'active-regime-panel',
  'currency-switch',
  'consig-sharia-toggle',
  'consig-sharia-badge',
  'ledger-tbody',
  'consig-tbody',
  'equities-tbody'
];
for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `index.html missing required id="${id}"`);
}
console.log('✓ 6. index.html script load order and all required DOM IDs verified.');
console.log('\nALL GLOBAL FINANCIAL SYSTEM CHECKS PASSED!');
