import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ROOT = path.resolve('d:/Nova pasta/GitHub/sistemafinanceiro/Sistema financeiro');

const JS_FILES = [
  'js/security.js',
  'js/jurisdictions-data.js',
  'js/regimes-tier1-extra.js',
  'js/regimes-engine.js',
  'js/intl-standards.js',
  'js/i18n.js',
  'js/i18n-platform.js',
  'js/i18n-compliance.js',
  'js/i18n-modules.js',
  'js/i18n-global.js',
  'js/i18n-global-intl.js',
  'js/main.js',
  'js/finance.js',
  'js/markets.js',
  'js/registry.js'
];

// 1. Verify syntax of every JS file via vm.Script
for (const rel of JS_FILES) {
  const full = path.join(ROOT, rel);
  const src = fs.readFileSync(full, 'utf8');
  new vm.Script(src, { filename: rel });
}
console.log(`✓ 1. Syntax check passed for all ${JS_FILES.length} JS files.`);

// 2. Load data + regulatory engine + ALL i18n bundles into a sandboxed window context
const storage = new Map();
const dispatchedEvents = [];
const sandbox = {
  window: null,
  document: {
    documentElement: { lang: 'pt-BR', dir: 'ltr' },
    dispatchEvent: (ev) => dispatchedEvents.push(ev),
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
for (const rel of JS_FILES.slice(0, JS_FILES.indexOf('js/main.js'))) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(src, ctx, { filename: rel });
}

const ENG = sandbox.VALMONT_ENGINE;
const LIST = ENG.getAllJurisdictions();
const CURR = sandbox.VALMONT_CURRENCIES;
const I18N = sandbox.VALMONT_I18N;
const LANGS = Array.from(sandbox.VALMONT_SUPPORTED_LANGS);
const LANG_META = sandbox.VALMONT_LANG_META;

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
  assert.ok(reg.macro && reg.macro.fiscalYear && reg.macro.bankingWeek && reg.macro.depositInsurance && reg.macro.fxRegime && reg.macro.policyRateLabel, `Missing macro metadata for ${item.code}`);
  assert.ok(reg.paymentRails.instant?.name && reg.paymentRails.bankClearing?.name, `Missing payment rails for ${item.code}`);
  assert.ok(reg.credit.facilities.length >= 4, `Missing credit facilities for ${item.code}`);
  assert.ok(reg.credit.usuryCapAnnualPct > 0 && reg.credit.maxDtiRatio > 0, `Invalid credit limits for ${item.code}`);
  assert.ok(reg.equities.localStocks.length >= 3, `Missing equity universe for ${item.code}`);

  const conv = ENG.convertAmount(1000, 'USD', item.currency);
  assert.ok(Number.isFinite(conv) && conv > 0, `Bad FX conversion for ${item.currency}`);
  for (const lang of LANGS) {
    const formatted = ENG.formatMoney(conv, item.currency, lang);
    assert.ok(typeof formatted === 'string' && formatted.length > 0 && !/NaN|undefined/.test(formatted), `Bad money format for ${item.currency} in ${lang}`);
  }
  assert.ok(reg.taxId.validate(reg.taxId.example), `Tax ID example failed for ${item.code}: ${reg.taxId.example}`);
}
console.log(`✓ 2. All ${LIST.length} jurisdictions & ${Object.keys(CURR).length} ISO 4217 currencies passed complete regime + FX + 9-lang formatting + Tax ID validation.`);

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
assert.ok(!ENG.formatMoney(150000, 'JPY', 'ja').includes('.00'), 'JPY must have 0 decimal places');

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

// Verify 48 Tier 1 profiles & banking calendar logic
const tier1Count = LIST.filter((j) => ENG.getRegime(j.code).tier === 1).length;
assert.ok(tier1Count >= 40, `Expected >=40 Tier 1 profiles, got ${tier1Count}`);
for (const code of ['NL', 'LU', 'IE', 'SE', 'NO', 'DK', 'PL', 'TR', 'IL', 'TW', 'ID', 'MY', 'TH', 'VN', 'NZ', 'QA', 'PE', 'UY', 'PA', 'BM', 'VG', 'NG', 'EG']) {
  const r = ENG.getRegime(code);
  assert.equal(r.tier, 1, `Expected ${code} to be Tier 1`);
  assert.ok(r.taxId.validate(r.taxId.example), `Invalid Tax ID example for ${code}`);
}
for (const code of ['SA', 'IL', 'EG', 'QA']) {
  const iso = ENG.nextBusinessDateISO(5, code);
  const d = new Date(`${iso}T12:00:00Z`).getUTCDay();
  assert.ok(d !== 5 && d !== 6, `${code} Sun-Thu banking date landed on Fri/Sat: ${iso}`);
}
for (const code of ['BR', 'US', 'CH', 'AE']) {
  const iso = ENG.nextBusinessDateISO(5, code);
  const d = new Date(`${iso}T12:00:00Z`).getUTCDay();
  assert.ok(d !== 0 && d !== 6, `${code} Mon-Fri banking date landed on Sat/Sun: ${iso}`);
}
console.log(`✓ 3. Country-specific rule assertions passed (${tier1Count} Tier 1 profiles, Sun-Thu vs Mon-Fri banking calendars, Sharia, sanctions & territories).`);

// 3B. Next-Gen International Standards (ISO 17442 LEI, VoP, ISO 20022 XML, BIS Nexus/Agorá, CARF, T+1)
const STD = sandbox.VALMONT_STANDARDS;
assert.ok(STD, 'VALMONT_STANDARDS must be loaded');
const sampleBrLei = STD.getSampleLeiForCountry('BR');
assert.equal(STD.validateLei(sampleBrLei), true, `Generated LEI must pass MOD 97-10: ${sampleBrLei}`);
assert.equal(STD.validateLei('5493001KJTIIGC8Y1R12'), true, 'Real GLEIF LEI must pass MOD 97-10');
assert.equal(STD.validateLei('5493001KJTIIGC8Y1R99'), false, 'Tampered LEI check digits must fail MOD 97-10');

assert.equal(STD.verifyPayee('Holding Alvorada SA', '18.420.915/0001-32', 'BR', sampleBrLei).status, 'MATCH');
assert.equal(STD.verifyPayee('Alvorada', '18.420.915/0001-32', 'BR').status, 'CLOSE_MATCH');
assert.equal(STD.verifyPayee('Holding Alvorada', '123', 'BR').status, 'NO_MATCH');

const nexus = STD.evaluateCorridor('SG', 'IN', 50000);
assert.equal(nexus.recommended.id, 'BIS_NEXUS', 'SG -> IN must route via BIS Project Nexus');
const agora = STD.evaluateCorridor('US', 'CH', 100000);
assert.equal(agora.recommended.id, 'BIS_AGORA', 'US -> CH must route via BIS Project Agorá Atomic PvP');
const blocked = STD.evaluateCorridor('US', 'KP', 50000);
assert.equal(blocked.blocked, true, 'US -> KP must be blocked by OFAC sanctions');

const painXml = STD.generatePain001Xml({ id: 'VLM-2027-9001', isoId: 'E2E-BR-9001', client: 'Test Corp', taxId: '18.420.915/0001-32', city: 'São Paulo', lei: sampleBrLei, jurisdiction: 'BR', desc: 'Advisory', currency: 'BRL', amount: 10000, dueDate: '2027-01-15' });
assert.ok(painXml.includes('pain.001.001.09') && painXml.includes(`<LEI>${sampleBrLei}</LEI>`) && painXml.includes('<TwnNm>São Paulo</TwnNm>'), 'pain.001 XML invalid');
const camtXml = STD.generateCamt053Xml([{ id: 'VLM-2027-9001', isoId: 'E2E-BR-9001', client: 'Test Corp', taxId: '18.420.915/0001-32', city: 'São Paulo', lei: sampleBrLei, jurisdiction: 'BR', desc: 'Advisory', currency: 'BRL', amount: 10000, dueDate: '2027-01-15', status: 'paid' }], 'BRL');
assert.ok(camtXml.includes('camt.053.001.08') && camtXml.includes('<Cd>BOOK</Cd>'), 'camt.053 XML invalid');

assert.equal(STD.getSettlementTransition('GB').cycle, 'T+2 → T+1 (Oct 2027)');
assert.equal(STD.getSettlementTransition('US').cycle, 'T+1');
assert.match(STD.getCarfStatus('DE').code, /CARF \+ CRS 2\.0 Active/);

// 3C. DORA Hash Chain, Amortization (PRICE/SAC/Murabaha), Banking Session & Multi-Country Comparator
const sampleAudit = [
  { time: '2027-01-01 12:00 UTC', msg: 'Event 2', norm: 'DORA' },
  { time: '2027-01-01 11:00 UTC', msg: 'Event 1', norm: 'FATF' }
];
const chained = STD.buildChainedAudit(sampleAudit);
assert.equal(STD.verifyAuditChain(chained.entries).valid, true, 'DORA hash chain must verify cleanly');
const tampered = chained.entries.map((e, i) => (i === 1 ? { ...e, msg: 'Tampered!' } : e));
assert.equal(STD.verifyAuditChain(tampered).valid, false, 'Tampered DORA audit entry MUST fail verification');

const priceSched = STD.buildAmortizationSchedule(100000, 0.015, 48, 'price', false);
const sacSched = STD.buildAmortizationSchedule(100000, 0.015, 48, 'sac', false);
const murabahaSched = STD.buildAmortizationSchedule(100000, 0.015, 48, 'price', true);
assert.ok(sacSched.totalCost < priceSched.totalCost, 'SAC total interest must be lower than PRICE');
assert.equal(murabahaSched.mode, 'murabaha', 'Sharia mode must force Murabaha schedule');
const extraImp = STD.calcExtraPaymentImpact(100000, 0.015, 48, 500, false);
assert.ok(extraImp.monthsSaved > 0 && extraImp.interestSaved > 0, 'Extra payment must save months and interest');

const friDate = new Date('2027-01-01T12:00:00Z'); // Friday
const sunDate = new Date('2027-01-03T12:00:00Z'); // Sunday
assert.equal(STD.getBankingSessionStatus('SA', friDate).status, 'WEEKEND', 'SA Friday must be WEEKEND');
assert.equal(STD.getBankingSessionStatus('SA', sunDate).status, 'OPEN', 'SA Sunday must be OPEN');
assert.equal(STD.getBankingSessionStatus('US', friDate).status, 'OPEN', 'US Friday must be OPEN');
assert.equal(STD.getBankingSessionStatus('US', sunDate).status, 'WEEKEND', 'US Sunday must be WEEKEND');

const cmp = STD.compareJurisdictions(['BR', 'CH', 'SG']);
assert.equal(cmp.length, 3, 'Comparator must return 3 jurisdiction snapshots');
assert.equal(cmp[1].currency, 'CHF');
assert.equal(cmp[2].currency, 'SGD');
console.log('✓ 3B. Next-Gen International Standards passed (LEI MOD 97-10, VoP, pain.001/camt.053 XML, BIS Nexus & Agorá, CARF/CRS 2.0, T+1, DORA Hash Chain, Amortization & Comparator).');

// 5. Multilingual / endonym / capital / alias / Intl.DisplayNames search assertions
assert.ok(ENG.searchJurisdictions('Deutschland', 'all', 'de').some((x) => x.code === 'DE'));
assert.ok(ENG.searchJurisdictions('日本', 'all', 'ja').some((x) => x.code === 'JP'));
assert.ok(ENG.searchJurisdictions('السعودية', 'all', 'ar').some((x) => x.code === 'SA'));
assert.ok(ENG.searchJurisdictions('Holanda', 'all', 'pt').some((x) => x.code === 'NL'));
assert.ok(ENG.searchJurisdictions('Arménia', 'all', 'pt').some((x) => x.code === 'AM'));
assert.ok(ENG.searchJurisdictions('George Town', 'all', 'en').some((x) => x.code === 'KY'));
assert.ok(ENG.searchJurisdictions('CHF', 'all', 'en').some((x) => x.code === 'CH'));
assert.equal(ENG.getLocalizedCountryName(ENG.getJurisdiction('BR'), 'fr'), 'Brésil');
assert.equal(ENG.getLocalizedCountryName(ENG.getJurisdiction('BR'), 'de'), 'Brasilien');
assert.equal(ENG.getLocalizedCountryName(ENG.getJurisdiction('BR'), 'ja'), 'ブラジル');
assert.equal(ENG.getLocalizedCountryName(ENG.getJurisdiction('BR'), 'zh'), '巴西');
assert.equal(ENG.getLocalizedCountryName(ENG.getJurisdiction('BR'), 'ar'), 'البرازيل');
console.log('✓ 4. Endonym, capital, alias, currency & Intl.DisplayNames 9-language localization assertions passed.');

// 6. Deep 9-Language i18n verification against EVERY data-i18n* attribute in index.html
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const resolveKey = (obj, p) => p.split('.').reduce((a, k) => (a && a[k] !== undefined ? a[k] : undefined), obj);
const htmlKeys = [...new Set([...html.matchAll(/data-i18n(?:-(?:html|placeholder|aria))?="([^"]+)"/g)].map((m) => m[1]))];

assert.deepEqual(LANGS, ['pt', 'en', 'es', 'fr', 'de', 'it', 'zh', 'ja', 'ar']);

for (const l of LANGS) {
  const d = I18N[l];
  assert.ok(d, `Missing dictionary for ${l}`);
  assert.equal(LANG_META[l].dir, l === 'ar' ? 'rtl' : 'ltr', `Wrong dir for ${l}`);
  assert.equal(d.dir || 'ltr', l === 'ar' ? 'rtl' : 'ltr', `Wrong dict dir for ${l}`);

  // Verify every single HTML data-i18n* key resolves cleanly
  let untranslated = 0;
  for (const key of htmlKeys) {
    const val = resolveKey(d, key);
    assert.ok(typeof val === 'string' && val.trim().length > 0, `Missing/empty key "${key}" in lang "${l}"`);
    assert.ok(!val.includes('[object Object]') && !val.includes('undefined'), `Corrupted string for "${key}" in "${l}"`);
    const enVal = resolveKey(I18N.en, key);
    if (l !== 'en' && val === enVal && !key.startsWith('modules.consignado.convenios.') && !key.startsWith('compliance.treasuryExtras.jurisdictions.')) {
      untranslated++;
    }
  }
  assert.ok(untranslated <= 15, `Too many untranslated HTML keys in "${l}": ${untranslated}`);

  // Verify dynamic contact confirmation functions in all 9 languages
  const msg = d.contact.success.buildMessage('Alex', 'Advisory', 'Valmont Corp');
  const wa = d.contact.success.buildWhatsappText('Alex Silva', 'Valmont Corp', 'VP-2027-1001', 'Advisory', 'Urgent');
  assert.ok(typeof msg === 'string' && msg.includes('Alex') && !msg.includes('undefined'), `Broken buildMessage in ${l}`);
  assert.ok(typeof wa === 'string' && wa.includes('VP-2027-1001') && !wa.includes('undefined'), `Broken buildWhatsappText in ${l}`);

  // Verify metrics formatting in all 9 languages
  assert.equal(d.about.metrics.length, 3, `Expected 3 about metrics in ${l}`);
  for (const m of d.about.metrics) {
    assert.ok(typeof m.value === 'number' && typeof m.label === 'string' && m.label.length > 0);
  }
}
console.log(`✓ 5. All 9 languages verified across all ${htmlKeys.length} HTML data-i18n* keys, contact builders, metrics, and RTL direction.`);

// 7. HTML script order, CSS RTL rules & DOM IDs check
for (const rel of JS_FILES) {
  assert.ok(html.includes(`src="${rel}"`), `index.html missing script tag for ${rel}`);
}
const css = fs.readFileSync(path.join(ROOT, 'css/styles.css'), 'utf8');
assert.ok(css.includes('html[dir="rtl"]') && css.includes('[dir="rtl"]'), 'css/styles.css missing RTL rules');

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
  'compare-modal',
  'compare-sel-1',
  'compare-table-wrap',
  'jbar-market-status',
  'btn-sync-fx',
  'btn-export-dossier',
  'audit-chain-badge',
  'amort-tbody',
  'consig-extra-payment',
  'fx-exposure-bars',
  'stress-portfolio-val',
  'net-after-tax-pnl',
  'ledger-tbody',
  'consig-tbody',
  'equities-tbody',
  'panel-registry',
  'client-reg-form',
  'service-reg-form',
  'clients-tbody',
  'services-grid',
  'mandates-tbody',
  'srv-sla',
  'service-search',
  'service-cycle-filter',
  'btn-export-services-csv'
];
for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `index.html missing required id="${id}"`);
}
console.log('✓ 6. index.html script load order, CSS RTL rules, and all required DOM IDs verified.');
console.log('\nALL GLOBAL FINANCIAL & 9-LANGUAGE SYSTEM CHECKS PASSED!');
