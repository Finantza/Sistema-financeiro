/**
 * End-to-End Behavioral Test Suite for Valmont Private Financial System
 * Executes the real browser scripts (jurisdictions-data, regimes-engine, i18n*,
 * main.js, finance.js, markets.js) inside a lightweight DOM runtime and verifies
 * all interactive flows, validations, Sharia toggle, maxTerm caps, cross-country
 * portfolio persistence, OFAC SWIFT blocking, dividend credits, reset demo, and contact form.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ROOT = path.resolve('d:/Nova pasta/GitHub/sistemafinanceiro/Sistema financeiro');

// Minimal faithful DOM element harness
class FakeClassList {
  constructor(el) {
    this.el = el;
    this.set = new Set();
  }
  add(...cls) { cls.forEach((c) => this.set.add(c)); }
  remove(...cls) { cls.forEach((c) => this.set.delete(c)); }
  contains(c) { return this.set.has(c); }
  toggle(c, force) {
    if (force === undefined) {
      if (this.set.has(c)) { this.set.delete(c); return false; }
      this.set.add(c); return true;
    }
    if (force) this.set.add(c); else this.set.delete(c);
    return Boolean(force);
  }
}

class FakeEl {
  constructor(tag = 'div', id = '', attrs = {}) {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.attrs = { ...attrs };
    this.dataset = {};
    this.style = {};
    this.classList = new FakeClassList(this);
    this.children = [];
    this.parentNode = null;
    this.listeners = new Map();
    this.hidden = false;
    this.checked = false;
    this.value = attrs.value ?? '';
    this.placeholder = attrs.placeholder ?? '';
    this._innerHTML = '';
    this._textContent = attrs.text ?? '';
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') String(v).split(/\s+/).filter(Boolean).forEach((c) => this.classList.add(c));
      if (k.startsWith('data-')) {
        const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[camel] = v;
      }
    });
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(html) {
    this._innerHTML = String(html);
    this._textContent = String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    // Parse <option value="...">text</option> into fake option children when setting select HTML
    if (this.tagName === 'SELECT') {
      this.children = [];
      for (const m of String(html).matchAll(/<option\b[^>]*value="([^"]*)"[^>]*>([^<]*)<\/option>/gi)) {
        const opt = new FakeEl('option', '', { value: m[1], text: m[2] });
        opt.parentNode = this;
        this.children.push(opt);
      }
      if (this.children.length && !this.children.some((c) => c.value === this.value)) {
        this.value = this.children[0].value;
      }
    }
  }
  get textContent() { return this._textContent; }
  set textContent(t) { this._textContent = String(t); }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
    if (k === 'placeholder') this.placeholder = String(v);
  }
  getAttribute(k) { return this.attrs[k] ?? null; }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatchEvent(ev) {
    ev.target = ev.target || this;
    ev.preventDefault = ev.preventDefault || (() => {});
    for (const fn of this.listeners.get(ev.type) || []) fn(ev);
    return true;
  }
  querySelector(sel) {
    if (sel.startsWith('#')) {
      const id = sel.slice(1);
      if (this._innerHTML.includes(`id="${id}"`)) return this._dynamicSubEl(id);
      return this.children.find((c) => c.id === id) || null;
    }
    if (sel.startsWith('option[value="')) {
      const val = sel.match(/value="([^"]+)"/)?.[1];
      return this.children.find((c) => c.value === val) || null;
    }
    return null;
  }
  _dynamicSubEl(id) {
    this._dynMap = this._dynMap || new Map();
    if (!this._dynMap.has(id)) {
      const el = new FakeEl('div', id);
      if (id === 'copy-target') {
        const m = this._innerHTML.match(/id="copy-target"[^>]*>([^<]*)</);
        el.textContent = m ? m[1] : '';
      }
      this._dynMap.set(id, el);
    }
    return this._dynMap.get(id);
  }
  querySelectorAll() { return []; }
  closest(sel) {
    if (sel.startsWith('[data-')) {
      const attr = sel.slice(1, -1);
      const camel = attr.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
      if (this.dataset[camel] !== undefined) return this;
    }
    return null;
  }
  contains(node) { return node === this; }
  focus() { doc.activeElement = this; }
  blur() { if (doc.activeElement === this) doc.activeElement = null; }
  reset() {
    this.children.forEach((c) => { if ('value' in c) c.value = ''; });
  }
  scrollIntoView() {}
}

// Build DOM elements registry for all IDs used by main.js, finance.js, and markets.js
const byId = new Map();
const regEl = (tag, id, attrs = {}) => {
  const el = new FakeEl(tag, id, attrs);
  if (id) byId.set(id, el);
  return el;
};

// Core IDs
[
  ['div', 'preloader'], ['header', 'site-header'], ['a', 'floating-whatsapp'], ['a', 'whatsapp-direct-btn'],
  ['ul', 'hero-cities'], ['ul', 'footer-offices'], ['button', 'menu-toggle'], ['div', 'mobile-drawer'],
  ['div', 'executive-modal'], ['span', 'modal-eyebrow'], ['div', 'modal-body'],
  ['div', 'country-modal'], ['input', 'country-search-input'], ['div', 'country-list'],
  ['div', 'compare-modal'], ['select', 'compare-sel-1'], ['select', 'compare-sel-2'], ['select', 'compare-sel-3'], ['div', 'compare-table-wrap'],
  ['strong', 'jbar-country-name'], ['span', 'jbar-endonym'], ['span', 'jbar-meta'], ['span', 'jbar-fx-badge'], ['span', 'jbar-market-status'], ['button', 'btn-sync-fx'],
  ['div', 'lang-suggestion-bar'], ['span', 'lang-suggestion-text'], ['button', 'btn-accept-suggested-lang'],
  ['div', 'sanction-alert-banner'], ['strong', 'sanction-banner-title'], ['span', 'sanction-banner-text'],
  ['div', 'active-regime-panel'], ['div', 'compliance-grid'], ['aside', 'privacy-banner'],
  ['button', 'privacy-essential-btn'], ['button', 'privacy-accept-btn'], ['button', 'reopen-privacy-banner'],
  ['div', 'treasury-toast'], ['span', 'current-year'],
  // Tab 01 Treasury
  ['div', 'currency-switch'], ['button', 'btn-new-charge'], ['button', 'btn-export-csv'], ['button', 'btn-export-camt053'], ['button', 'btn-export-dossier'], ['button', 'btn-reset-demo'],
  ['span', 'audit-chain-badge'], ['span', 'ledger-count-badge'],
  ['select', 'corridor-dest-country'], ['input', 'corridor-amount', { value: '50000' }], ['div', 'corridor-result-grid'],
  ['strong', 'kpi-balance'], ['strong', 'kpi-received'], ['strong', 'kpi-pending'], ['strong', 'kpi-rate'],
  ['div', 'cashflow-chart'], ['div', 'mix-bars'], ['input', 'ledger-search'],
  ['select', 'ledger-status-filter', { value: 'all' }], ['select', 'ledger-method-filter', { value: 'all' }],
  ['tbody', 'ledger-tbody'], ['ul', 'audit-log-list'],
  ['div', 'charge-modal'], ['form', 'new-charge-form'], ['input', 'charge-client'], ['input', 'charge-desc'],
  ['button', 'btn-fill-taxid-example'], ['button', 'btn-fill-lei-example'],
  ['input', 'charge-taxid'], ['input', 'charge-city'], ['input', 'charge-lei'],
  ['div', 'vop-preview-bar'], ['strong', 'vop-preview-badge'], ['span', 'vop-preview-detail'],
  ['select', 'charge-jurisdiction'], ['input', 'charge-amount'],
  ['select', 'charge-currency'], ['select', 'charge-method', { value: 'pix' }], ['input', 'charge-due'],
  ['span', 'charge-form-error'], ['strong', 'preview-gross'], ['strong', 'preview-fee'],
  ['strong', 'preview-tax'], ['strong', 'preview-settlement'], ['strong', 'preview-net'],
  ['div', 'checkout-modal'], ['span', 'checkout-eyebrow'], ['div', 'checkout-modal-body'],
  // Tab 02 Credit
  ['div', 'panel-treasury'], ['div', 'panel-consignado'], ['div', 'panel-equities'], ['div', 'panel-registry'],
  // Tab 04 Clients Registry & Services Catalog
  ['strong', 'reg-kpi-clients'], ['span', 'reg-kpi-clients-hint'], ['strong', 'reg-kpi-kyc'], ['span', 'reg-kpi-kyc-hint'],
  ['strong', 'reg-kpi-services'], ['strong', 'reg-kpi-mrr'], ['span', 'reg-kpi-mrr-hint'],
  ['form', 'client-reg-form'], ['input', 'reg-edit-id'], ['input', 'reg-client-name'], ['select', 'reg-client-type', { value: 'pj' }],
  ['select', 'reg-client-country', { value: 'BR' }], ['input', 'reg-client-taxid'], ['input', 'reg-client-lei'],
  ['input', 'reg-client-city'], ['input', 'reg-client-email'], ['input', 'reg-client-phone'], ['select', 'reg-client-risk', { value: 'qualified' }],
  ['span', 'reg-client-error'], ['button', 'btn-reg-cancel-edit'], ['button', 'btn-reg-fill-taxid'], ['button', 'btn-reg-fill-lei'],
  ['input', 'reg-client-search'], ['select', 'reg-client-type-filter', { value: 'all' }], ['tbody', 'clients-tbody'],
  ['form', 'service-reg-form'], ['input', 'srv-edit-id'], ['button', 'btn-srv-cancel-edit'], ['button', 'btn-export-clients-csv'], ['input', 'srv-name'], ['select', 'srv-category', { value: 'wealth' }],
  ['select', 'srv-cycle', { value: 'monthly' }], ['input', 'srv-price'], ['select', 'srv-method', { value: 'pix' }], ['select', 'srv-sla', { value: 'priority' }],
  ['input', 'srv-desc'], ['span', 'srv-error'], ['select', 'service-assign-client'], ['input', 'service-search'],
  ['select', 'service-category-filter', { value: 'all' }], ['select', 'service-cycle-filter', { value: 'all' }],
  ['button', 'btn-export-services-csv'], ['div', 'services-grid'], ['tbody', 'mandates-tbody'],
  ['span', 'consig-eyebrow-dynamic'], ['p', 'consig-subtitle-dynamic'],
  ['input', 'consig-sharia-toggle'], ['span', 'consig-sharia-badge'],
  ['strong', 'consig-kpi-margin'], ['strong', 'consig-kpi-volume'], ['strong', 'consig-kpi-rate'], ['strong', 'consig-kpi-savings'],
  ['span', 'consig-hint-1'], ['span', 'consig-hint-2'], ['span', 'consig-hint-3'], ['span', 'consig-hint-4'],
  ['form', 'consig-form'], ['input', 'consig-client'], ['select', 'consig-convenio'],
  ['input', 'consig-income', { value: '14000' }], ['input', 'consig-committed', { value: '1200' }],
  ['input', 'consig-amount', { value: '65000' }], ['select', 'consig-term', { value: '48' }],
  ['input', 'consig-current-rate', { value: '2.15' }], ['span', 'consig-error'],
  ['button', 'btn-consig-portability'], ['tbody', 'consig-tbody'],
  ['strong', 'sim-installment'], ['strong', 'sim-rate'], ['strong', 'sim-cet'], ['strong', 'sim-iof'],
  ['strong', 'sim-margin-status'], ['strong', 'sim-port-economy'],
  ['span', 'amort-active-mode'], ['input', 'consig-extra-payment', { value: '0' }],
  ['strong', 'amort-total-paid'], ['strong', 'amort-total-cost'], ['strong', 'amort-months-saved'], ['strong', 'amort-interest-saved'],
  ['button', 'btn-export-amort-csv'], ['tbody', 'amort-tbody'],
  // Tab 03 Equities
  ['strong', 't1-readiness-badge'], ['small', 't1-readiness-detail'],
  ['strong', 'carf-status-badge'], ['small', 'carf-status-detail'],
  ['div', 'fx-exposure-bars'], ['strong', 'stress-portfolio-val'], ['em', 'cgt-rate-badge'], ['strong', 'cgt-est-val'], ['strong', 'net-after-tax-pnl'],
  ['strong', 'eq-kpi-value'], ['strong', 'eq-kpi-pnl'], ['span', 'eq-kpi-pnl-pct'],
  ['strong', 'eq-kpi-divs'], ['strong', 'eq-kpi-dy'],
  ['span', 'eq-hint-1'], ['span', 'eq-hint-3'], ['span', 'eq-hint-4'],
  ['div', 'benchmark-legend'], ['div', 'benchmark-chart'],
  ['form', 'equity-order-form'], ['select', 'order-ticker'], ['input', 'order-qty', { value: '100' }],
  ['input', 'order-price-display'], ['strong', 'order-total-display'],
  ['tbody', 'equities-tbody'], ['div', 'dividends-strip'], ['button', 'btn-credit-dividends'],
  // Contact Form
  ['form', 'exclusive-contact-form'], ['div', 'form-success'], ['p', 'form-success-text'],
  ['span', 'form-protocol'], ['button', 'form-reset-btn'], ['a', 'whatsapp-summary-link'],
  ['input', 'nome'], ['input', 'email'], ['input', 'telefone'], ['input', 'empresa'],
  ['select', 'objetivo'], ['textarea', 'mensagem'], ['input', 'consent-lgpd'],
  ['span', 'error-nome'], ['span', 'error-email'], ['span', 'error-telefone'],
  ['span', 'error-empresa'], ['span', 'error-objetivo'], ['span', 'error-consent']
].forEach(([tag, id, attrs]) => regEl(tag, id, attrs));

const langSelect = regEl('select', 'header-lang-select', { 'data-lang-select': '' });
const sellBtn = regEl('button', '', { 'data-order-side': 'sell' });
const buyBtn = regEl('button', '', { 'data-order-side': 'buy' });
const amortPriceBtn = regEl('button', '', { 'data-amort-mode': 'price' });
const amortSacBtn = regEl('button', '', { 'data-amort-mode': 'sac' });
const fxShockNegBtn = regEl('button', '', { 'data-fx-shock': '-0.15' });
const fxShockZeroBtn = regEl('button', '', { 'data-fx-shock': '0' });
const fxShockPosBtn = regEl('button', '', { 'data-fx-shock': '0.15' });

const docListeners = new Map();
const doc = {
  readyState: 'complete',
  title: '',
  body: new FakeEl('body'),
  activeElement: null,
  documentElement: { lang: 'pt-BR', dir: 'ltr' },
  getElementById: (id) => byId.get(id) || null,
  querySelector: (sel) => {
    if (sel.startsWith('#')) return byId.get(sel.slice(1)) || null;
    return null;
  },
  querySelectorAll: (sel) => {
    if (sel === '[data-lang-select]') return [langSelect];
    if (sel === '[data-order-side]') return [buyBtn, sellBtn];
    if (sel === '[data-amort-mode]') return [amortPriceBtn, amortSacBtn];
    if (sel === '[data-fx-shock]') return [fxShockNegBtn, fxShockZeroBtn, fxShockPosBtn];
    return [];
  },
  addEventListener: (type, fn) => {
    if (!docListeners.has(type)) docListeners.set(type, []);
    docListeners.get(type).push(fn);
  },
  dispatchEvent: (ev) => {
    ev.preventDefault = ev.preventDefault || (() => {});
    for (const fn of docListeners.get(ev.type) || []) fn(ev);
    return true;
  }
};

const storage = new Map();
const sandbox = {
  window: null,
  document: doc,
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v))
  },
  location: { search: '' },
  scrollY: 0,
  matchMedia: () => ({ matches: true }),
  addEventListener: () => {},
  CustomEvent: class CustomEvent {
    constructor(type, init) { this.type = type; this.detail = init?.detail; }
  },
  URLSearchParams,
  Intl,
  console,
  setTimeout: (fn, ms) => { if (ms <= 300) fn(); return 0; },
  clearTimeout: () => {},
  requestAnimationFrame: (fn) => fn(999999),
  performance: { now: () => 0 }
};
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);

const ALL_SCRIPTS = [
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

for (const rel of ALL_SCRIPTS) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel });
}
const ENG = sandbox.VALMONT_ENGINE;

/* ==========================================================================
   FLOW 1: TAB 01 — NEW CHARGE VALIDATION, SCA SETTLEMENT & KP OFAC BLOCK
   ========================================================================== */
byId.get('btn-new-charge').dispatchEvent({ type: 'click' });
byId.get('charge-client').value = 'Teste E2E Ltda';
byId.get('charge-desc').value = 'Honorario Teste';
byId.get('charge-amount').value = '25000';
byId.get('charge-taxid').value = '123'; // Invalid BR CPF/CNPJ
byId.get('charge-method').value = 'pix';
byId.get('new-charge-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('charge-form-error').textContent.length > 0, 'Invalid BR Tax ID must be rejected');

// One-click Tax ID helper MUST immediately update VoP to MATCH even before LEI is filled
byId.get('btn-fill-taxid-example').dispatchEvent({ type: 'click' });
assert.equal(byId.get('charge-taxid').value, '18.420.915/0001-32', 'Tax ID helper must fill BR example');
assert.ok(byId.get('vop-preview-badge').textContent.includes('MATCH'), 'Tax ID helper must immediately refresh VoP to MATCH');
byId.get('btn-fill-lei-example').dispatchEvent({ type: 'click' });
assert.ok(byId.get('vop-preview-badge').textContent.includes('vLEI Verified'), 'VoP must confirm vLEI Verified match');
byId.get('new-charge-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('checkout-modal').classList.contains('is-open'), 'Checkout modal must open on valid charge');
assert.ok(byId.get('ledger-tbody').innerHTML.includes('Teste E2E Ltda'), 'New charge must appear in ledger');

// Try settling WITHOUT SCA checkbox -> blocked
const settleIdMatch = byId.get('checkout-modal-body').innerHTML.match(/data-confirm-settle="([^"]+)"/);
assert.ok(settleIdMatch, 'Settle button must be present in checkout modal');
const settleBtnFake = new FakeEl('button', '', { 'data-confirm-settle': settleIdMatch[1] });
byId.get('checkout-modal-body')._dynamicSubEl('sca-confirm-check').checked = false;
byId.get('checkout-modal-body').dispatchEvent({ type: 'click', target: settleBtnFake });
assert.ok(byId.get('checkout-modal-body')._dynamicSubEl('sca-error').textContent.length > 0, 'SCA error must block settlement');

// Check SCA -> settle succeeds
byId.get('checkout-modal-body')._dynamicSubEl('sca-confirm-check').checked = true;
byId.get('checkout-modal-body').dispatchEvent({ type: 'click', target: settleBtnFake });
assert.ok(byId.get('checkout-modal-body').innerHTML.includes('checkout-paid-banner'), 'Paid banner must appear after SCA settlement');
assert.ok(byId.get('audit-log-list').innerHTML.includes('Teste E2E Ltda'), 'Settlement must log to audit trail');

// OFAC Sanctions SWIFT block on KP
ENG.setActiveCountry('KP');
assert.equal(byId.get('sanction-alert-banner').hidden, false, 'KP sanctions alert banner must be visible');
byId.get('btn-new-charge').dispatchEvent({ type: 'click' });
byId.get('charge-client').value = 'Sanction Test';
byId.get('charge-desc').value = 'Wire Test';
byId.get('charge-amount').value = '5000';
byId.get('charge-taxid').value = 'KP-84102945';
byId.get('charge-jurisdiction').value = 'KP';
byId.get('charge-method').value = 'swift';
byId.get('new-charge-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('audit-log-list').innerHTML.includes('BLOCKED SWIFT'), 'OFAC SWIFT block must be logged in audit trail');
console.log('✓ E2E Flow 1 PASSED: Tab 01 Tax ID validation, checkout, SCA enforcement, settlement & KP OFAC SWIFT block.');

/* ==========================================================================
   FLOW 2: TAB 02 — SHARIA TOGGLE ON/OFF, MAX TERM CAPS (AE 48x, IT 120x), ORIGINATE & SETTLE
   ========================================================================== */
ENG.setActiveCountry('SA');
assert.equal(byId.get('consig-sharia-toggle').checked, true, 'SA must auto-enable Sharia mode');
assert.equal(byId.get('consig-sharia-badge').hidden, false, 'SA Sharia badge must be visible');
assert.ok(byId.get('sim-rate').textContent.includes('Murabaha'), 'SA rate must show Murabaha');

// Uncheck Sharia toggle manually -> MUST actually disable Sharia mode!
byId.get('consig-sharia-toggle').checked = false;
byId.get('consig-sharia-toggle').dispatchEvent({ type: 'change' });
assert.equal(byId.get('consig-sharia-badge').hidden, true, 'Unchecking Sharia toggle must hide Sharia badge');
assert.ok(byId.get('consig-hint-3').textContent.includes('20.0%'), 'Unchecking Sharia toggle must restore Cap hint');
assert.ok(!byId.get('sim-rate').textContent.includes('Murabaha'), 'Unchecking Sharia toggle must switch out of Murabaha');

// Re-check Sharia toggle, originate contract, and settle it
byId.get('consig-sharia-toggle').checked = true;
byId.get('consig-sharia-toggle').dispatchEvent({ type: 'change' });
byId.get('consig-client').value = 'Khalid Al-Rashid';
byId.get('consig-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('consig-tbody').innerHTML.includes('Khalid Al-Rashid'), 'New SA Sharia contract must appear in ledger');

// Verify AE maxTerm = 48x and IT maxTerm = 120x
ENG.setActiveCountry('AE');
const aeTerms = byId.get('consig-term').children.map((o) => Number(o.value));
assert.equal(Math.max(...aeTerms), 48, `AE maxTerm should be 48x, got ${aeTerms}`);

ENG.setActiveCountry('IT');
const itTerms = byId.get('consig-term').children.map((o) => Number(o.value));
assert.equal(Math.max(...itTerms), 120, `IT Cessione del Quinto maxTerm should be 120x, got ${itTerms}`);
console.log('✓ E2E Flow 2 PASSED: Tab 02 Sharia ON/OFF toggle, contract origination & AE (48x) / IT (120x) maxTerm caps.');

/* ==========================================================================
   FLOW 3: TAB 03 — EQUITIES BUY, CROSS-COUNTRY HOLDING PERSISTENCE (JP -> DE), SELL GUARD & DIVIDENDS
   ========================================================================== */
ENG.setActiveCountry('JP');
assert.equal(byId.get('order-ticker').value, '7203.T', 'JP must default order ticker to 7203.T');
byId.get('order-qty').value = '100';
byId.get('equity-order-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('equities-tbody').innerHTML.includes('7203.T'), 'Purchased 7203.T must appear in holdings');

// Switch country JP -> DE: 7203.T MUST STILL APPEAR in holdings, T+1 Oct 2027 & CARF active!
ENG.setActiveCountry('DE');
assert.equal(byId.get('order-ticker').value, 'SAP.DE', 'DE must default order ticker to SAP.DE');
assert.ok(byId.get('equities-tbody').innerHTML.includes('7203.T'), '7203.T holding MUST persist after switching from JP to DE!');
assert.ok(byId.get('t1-readiness-badge').textContent.includes('Oct 2027'), 'DE must show T+2 -> T+1 Oct 2027 transition');
assert.ok(byId.get('carf-status-badge').textContent.includes('CARF'), 'DE must show CARF + CRS 2.0 Active');
assert.ok(byId.get('corridor-result-grid').innerHTML.includes('BIS Project Agor'), 'DE -> CH corridor must surface BIS Project Agorá');

// Buy MiCA regulated stablecoin EURC.MICA -> must show CARF badge, log CARF/MiCA in audit & yield positive quarterly dividend
byId.get('order-ticker').value = 'EURC.MICA';
byId.get('order-qty').value = '5000';
byId.get('equity-order-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('equities-tbody').innerHTML.includes('CARF · CRS 2.0'), 'MiCA digital asset must display CARF/CRS 2.0 badge');
assert.ok(byId.get('audit-log-list').innerHTML.includes('CARF/DAC8'), 'Buying MiCA digital asset must log CARF/DAC8 in audit trail');
assert.ok(byId.get('dividends-strip').innerHTML.includes('EURC.MICA') && !byId.get('dividends-strip').innerHTML.includes('EUR 0,00'), 'EURC.MICA $1 tokenized asset must yield a positive non-zero quarterly dividend');

// Verify Cross-Border Corridor Router smart partner auto-selection (CH -> US Agorá, SG -> IN Nexus, never self-paired)
ENG.setActiveCountry('CH');
assert.equal(byId.get('corridor-dest-country').value, 'US', 'CH must auto-select US (never CH -> CH)');
assert.ok(byId.get('corridor-result-grid').innerHTML.includes('BIS Project Agor'), 'CH -> US corridor must surface BIS Project Agorá');
ENG.setActiveCountry('SG');
assert.equal(byId.get('corridor-dest-country').value, 'IN', 'SG must auto-select IN via BIS Project Nexus');
assert.ok(byId.get('corridor-result-grid').innerHTML.includes('BIS Project Nexus'), 'SG -> IN corridor must surface BIS Project Nexus');
ENG.setActiveCountry('DE');

// Oversell guard
sellBtn.dispatchEvent({ type: 'click' });
byId.get('order-qty').value = '999999';
byId.get('equity-order-form').dispatchEvent({ type: 'submit' });
assert.equal(byId.get('treasury-toast').hidden, false, 'Oversell must display error toast');

// Dividends credit -> Tab 01 Treasury
const ledgerBefore = byId.get('ledger-tbody').innerHTML;
byId.get('btn-credit-dividends').dispatchEvent({ type: 'click' });
assert.notEqual(byId.get('ledger-tbody').innerHTML, ledgerBefore, 'Crediting dividends must add a paid entry to Tab 01 ledger');
assert.ok(byId.get('ledger-tbody').innerHTML.includes('Dividends'), 'Treasury ledger must contain credited Dividends entry');
console.log('✓ E2E Flow 3 PASSED: Tab 03 JP buy, cross-country JP->DE holding persistence, sell guard & dividends-to-Treasury credit.');

/* ==========================================================================
   FLOW 4: RESET DEMO ACROSS ALL 3 TABS
   ========================================================================== */
byId.get('btn-reset-demo').dispatchEvent({ type: 'click' });
assert.ok(!byId.get('ledger-tbody').innerHTML.includes('Teste E2E Ltda'), 'Tab 01 must reset on Reset Demo');
assert.ok(!byId.get('consig-tbody').innerHTML.includes('Khalid Al-Rashid'), 'Tab 02 must reset on Reset Demo');
assert.ok(!byId.get('equities-tbody').innerHTML.includes('7203.T'), 'Tab 03 must reset on Reset Demo');
console.log('✓ E2E Flow 4 PASSED: Reset Demo cleanly restores all 3 tabs.');

/* ==========================================================================
   FLOW 5: CONTACT FORM VALIDATION, SUBMISSION & 9-LANGUAGE SWITCHING
   ========================================================================== */
// Empty submit -> errors
byId.get('exclusive-contact-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('error-nome').textContent.length > 0, 'Empty contact form must show nome error');
assert.ok(byId.get('error-consent').textContent.length > 0, 'Unchecked consent must show error');

// Valid submit -> protocol + WhatsApp summary
byId.get('nome').value = 'Henrique Vasconcelos';
byId.get('email').value = 'henrique@empresa.com.br';
byId.get('telefone').value = '+55 11 99999-8888';
byId.get('empresa').value = 'Grupo Alvorada';
byId.get('objetivo').value = 'Gestão Patrimonial';
byId.get('consent-lgpd').checked = true;
byId.get('exclusive-contact-form').dispatchEvent({ type: 'submit' });
assert.equal(byId.get('exclusive-contact-form').hidden, true, 'Contact form must hide on valid submit');
assert.equal(byId.get('form-success').hidden, false, 'Contact success panel must show');
assert.match(byId.get('form-protocol').textContent, /VP-\d{4}-\d{4}/, 'Protocol code must be generated');

// Switch all 9 languages dynamically with form success open -> verify zero throws & RTL toggle
for (const l of ['pt', 'en', 'es', 'fr', 'de', 'it', 'zh', 'ja', 'ar', 'pt']) {
  langSelect.value = l;
  langSelect.dispatchEvent({ type: 'change' });
  assert.equal(doc.documentElement.dir, l === 'ar' ? 'rtl' : 'ltr', `Dir mismatch for ${l}`);
}
byId.get('form-reset-btn').dispatchEvent({ type: 'click' });
assert.equal(byId.get('exclusive-contact-form').hidden, false, 'Contact form must reappear after reset');
console.log('✓ E2E Flow 5 PASSED: Contact form validation, protocol, 9-language dynamic switching & reset.');

/* ==========================================================================
   FLOW 6: INSTITUTIONAL ENHANCEMENTS (DORA HASH CHAIN, DOSSIER, CORRIDOR ACTION,
           AMORTIZATION PRICE/SAC/EXTRA, FX STRESS TEST + CGT & COMPARE MATRIX)
   ========================================================================== */
// 6A. DORA Hash Chain & Async Web Crypto SHA-256 Executive Dossier JSON Export
assert.ok(byId.get('audit-chain-badge').textContent.includes('DORA HASH CHAIN OK'), 'Audit chain badge must show verified DORA hash chain');
assert.match(byId.get('ledger-count-badge').textContent, /^\d+\/\d+$/, 'Ledger count badge must show filtered/total count');
const headBefore = byId.get('audit-chain-badge').textContent;
byId.get('btn-export-dossier').dispatchEvent({ type: 'click' });
await new Promise((r) => setTimeout(r, 15));
assert.notEqual(byId.get('audit-chain-badge').textContent, headBefore, 'Exporting dossier must advance DORA audit hash chain');
assert.ok(byId.get('audit-log-list').innerHTML.includes('DORA Executive Compliance Dossier'), 'Audit log must record Dossier export');

// Smart currency sync when changing charge-jurisdiction inside New Charge modal
byId.get('btn-new-charge').dispatchEvent({ type: 'click' });
byId.get('charge-jurisdiction').value = 'JP';
byId.get('charge-jurisdiction').dispatchEvent({ type: 'change' });
assert.equal(byId.get('charge-currency').value, 'JPY', 'Changing charge-jurisdiction to JP must auto-sync charge-currency to JPY');

// 6B. Corridor Router 1-click Issue via Corridor opens pre-filled Charge Modal
ENG.setActiveCountry('SG');
const issueCorridorBtn = new FakeEl('button', '', {
  'data-issue-corridor': 'IN',
  'data-corridor-curr': 'SGD',
  'data-corridor-amt': '75000',
  'data-corridor-rail': 'BIS Project Nexus (NGP Fast Interlink)'
});
byId.get('corridor-result-grid').dispatchEvent({ type: 'click', target: issueCorridorBtn });
assert.ok(byId.get('charge-modal').classList.contains('is-open'), 'Clicking Issue via Corridor must open Charge modal');
assert.equal(byId.get('charge-jurisdiction').value, 'IN', 'Charge modal must pre-fill destination jurisdiction IN');
assert.equal(byId.get('charge-amount').value, '75000', 'Charge modal must pre-fill corridor amount');

// 6C. Amortization PRICE -> SAC & Extra Payment Simulator
ENG.setActiveCountry('BR');
assert.equal(byId.get('amort-active-mode').textContent, 'PRICE', 'Default amortization mode must be PRICE');
const priceCostText = byId.get('amort-total-cost').textContent;
amortSacBtn.dispatchEvent({ type: 'click' });
assert.equal(byId.get('amort-active-mode').textContent, 'SAC', 'Clicking SAC must switch amortization to SAC');
assert.notEqual(byId.get('amort-total-cost').textContent, priceCostText, 'SAC total interest must differ from PRICE');
byId.get('consig-extra-payment').value = '1000';
byId.get('consig-extra-payment').dispatchEvent({ type: 'input' });
assert.ok(byId.get('amort-months-saved').textContent.includes('-'), 'Extra monthly payment must shorten loan term');
byId.get('btn-export-amort-csv').dispatchEvent({ type: 'click' });
assert.ok(byId.get('audit-log-list').innerHTML.includes('amortization CSV'), 'Amortization CSV export must log to audit trail');
ENG.setActiveCountry('SA');
assert.equal(byId.get('consig-extra-payment').value, '0', 'Switching country must reset extra payment to 0');
assert.equal(amortSacBtn.disabled, true, 'Sharia Murabaha mode must disable PRICE/SAC buttons');
ENG.setActiveCountry('BR');
assert.equal(amortSacBtn.disabled, false, 'Non-Sharia country must re-enable PRICE/SAC buttons');

// 6D. Portfolio Multi-Currency FX Exposure, CGT Tax Estimator & FX Stress Test (-15% vs +15%)
assert.ok(byId.get('fx-exposure-bars').innerHTML.includes('USD'), 'FX exposure bars must show USD allocation');
assert.equal(byId.get('cgt-rate-badge').textContent, '15.0%', 'BR CGT rate must be 15.0%');
const baseStressVal = byId.get('stress-portfolio-val').textContent;
fxShockPosBtn.dispatchEvent({ type: 'click' });
const posStressVal = byId.get('stress-portfolio-val').textContent;
assert.notEqual(posStressVal, baseStressVal, '+15% FX shock must recalculate stressed portfolio value');
ENG.setActiveCountry('CH');
assert.equal(byId.get('cgt-rate-badge').textContent, '0.0%', 'CH CGT rate must be 0.0%');

// 6E. Multi-Jurisdiction Compare Matrix Modal & 1-click Activate
const openCompareTrigger = new FakeEl('button', '', { 'data-open-compare-modal': '' });
doc.dispatchEvent({ type: 'click', target: openCompareTrigger });
assert.ok(byId.get('compare-modal').classList.contains('is-open'), 'Compare modal must open');
assert.ok(byId.get('compare-table-wrap').innerHTML.includes('compare-table'), 'Compare matrix table must render');
const actSgBtn = new FakeEl('button', '', { 'data-activate-compare': 'SG' });
byId.get('compare-table-wrap').dispatchEvent({ type: 'click', target: actSgBtn });
assert.equal(ENG.getActiveCountryCode(), 'SG', 'Clicking Activate in compare modal must switch active country to SG');
assert.equal(byId.get('compare-modal').classList.contains('is-open'), false, 'Compare modal must close after activation');
console.log('✓ E2E Flow 6 PASSED: DORA hash chain, Executive Dossier, Corridor action, PRICE/SAC amortization, FX Stress/CGT & Compare Matrix.');

/* ==========================================================================
   FLOW 7: TAB 04 — CLIENT KYC/KYB REGISTRY, SERVICES CATALOG & TREASURY BILLING
   ========================================================================== */
ENG.setActiveCountry('JP');
byId.get('reg-client-name').value = 'Sakura Holdings K.K.';
byId.get('reg-client-type').value = 'pj';
byId.get('reg-client-country').value = 'JP';
byId.get('reg-client-taxid').value = '123'; // Invalid JP Tax ID
byId.get('client-reg-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('reg-client-error').textContent.length > 0, 'Invalid JP Tax ID must be blocked in client onboarding');

// Fill valid JP Tax ID + vLEI and register client
byId.get('btn-reg-fill-taxid').dispatchEvent({ type: 'click' });
byId.get('btn-reg-fill-lei').dispatchEvent({ type: 'click' });
byId.get('reg-client-email').value = 'ir@sakura-holdings.jp';
byId.get('client-reg-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('clients-tbody').innerHTML.includes('Sakura Holdings K.K.'), 'New JP client must appear in clients directory');
assert.ok(byId.get('audit-log-list').innerHTML.includes('Sakura Holdings K.K.'), 'Onboarding must log to DORA audit trail');

// 1-click Bill Client -> pre-fills Tab 01 Charge Modal
const cliIdMatch = byId.get('clients-tbody').innerHTML.match(/data-bill-client="(CLI-[^"]+)"/);
assert.ok(cliIdMatch, 'Bill button must exist for onboarded client');
byId.get('clients-tbody').dispatchEvent({ type: 'click', target: new FakeEl('button', '', { 'data-bill-client': cliIdMatch[1] }) });
assert.ok(byId.get('charge-modal').classList.contains('is-open'), 'Billing a registered client must open Charge modal');
assert.equal(byId.get('charge-client').value, 'Sakura Holdings K.K.', 'Charge modal must pre-fill client name');

// Register a custom financial service
byId.get('srv-name').value = 'Tokyo Cross-Border Trust Mandate';
byId.get('srv-category').value = 'wealth';
byId.get('srv-cycle').value = 'quarterly';
byId.get('srv-price').value = '1800000';
byId.get('srv-method').value = 'swift';
byId.get('srv-desc').value = 'Quarterly family governance and custody';
byId.get('service-reg-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('services-grid').innerHTML.includes('Tokyo Cross-Border Trust Mandate'), 'Custom service must appear in catalog');

// Contract custom service -> generates pending receivable in Tab 01 Treasury Ledger
const srvIdMatch = byId.get('services-grid').innerHTML.match(/data-contract-service="(SRV-[^"]+)"/);
assert.ok(srvIdMatch, 'Contract button must exist on custom service');

// Edit custom service -> verify full Service CRUD parity
byId.get('services-grid').dispatchEvent({ type: 'click', target: new FakeEl('button', '', { 'data-edit-service': srvIdMatch[1] }) });
assert.equal(byId.get('srv-edit-id').value, srvIdMatch[1], 'Clicking Edit on service must populate edit mode');
byId.get('srv-name').value = 'Tokyo Cross-Border Trust Mandate v2';
byId.get('service-reg-form').dispatchEvent({ type: 'submit' });
assert.ok(byId.get('services-grid').innerHTML.includes('Tokyo Cross-Border Trust Mandate v2'), 'Edited service name must persist');

// Export Clients KYC CSV
byId.get('btn-export-clients-csv').dispatchEvent({ type: 'click' });
assert.ok(byId.get('audit-log-list').innerHTML.includes('KYC/KYB client directory CSV'), 'Clients CSV export must log to audit trail');

byId.get('service-assign-client').value = cliIdMatch[1];
byId.get('services-grid').dispatchEvent({ type: 'click', target: new FakeEl('button', '', { 'data-contract-service': srvIdMatch[1] }) });
assert.ok(
  byId.get('ledger-tbody').innerHTML.includes('Sakura Holdings K.K.') && byId.get('ledger-tbody').innerHTML.includes('E2E-JP-SRV'),
  'Contracting service must create a receivable in Tab 01 Treasury'
);
assert.ok(byId.get('mandates-tbody').innerHTML.includes('Tokyo Cross-Border Trust Mandate v2'), 'Contracting service must create active mandate in mandates ledger');
assert.ok(byId.get('reg-kpi-mrr-hint').textContent.includes('ARR'), 'MRR hint must display live ARR');

// Recurring cycle billing + complete mandate + export mandates CSV
const mndIdMatch = byId.get('mandates-tbody').innerHTML.match(/data-bill-mandate="(MND-[^"]+)"/);
assert.ok(mndIdMatch, 'Bill Cycle button must appear on newly created mandate');
byId.get('mandates-tbody').dispatchEvent({ type: 'click', target: new FakeEl('button', '', { 'data-bill-mandate': mndIdMatch[1] }) });
assert.ok(byId.get('mandates-tbody').innerHTML.includes('2× billed'), 'Billing recurring cycle must increment billedCount');
byId.get('btn-export-services-csv').dispatchEvent({ type: 'click' });
assert.ok(byId.get('audit-log-list').innerHTML.includes('service mandates CSV'), 'Mandates CSV export must log to DORA audit trail');
byId.get('mandates-tbody').dispatchEvent({ type: 'click', target: new FakeEl('button', '', { 'data-complete-mandate': mndIdMatch[1] }) });
assert.ok(byId.get('audit-log-list').innerHTML.includes('Completed service mandate'), 'Completing mandate must log to DORA audit trail');

// Reset Demo restores Tab 04 cleanly
byId.get('btn-reset-demo').dispatchEvent({ type: 'click' });
assert.ok(!byId.get('clients-tbody').innerHTML.includes('Sakura Holdings K.K.'), 'Reset Demo must restore default client registry');
assert.ok(!byId.get('services-grid').innerHTML.includes('Tokyo Cross-Border Trust Mandate'), 'Reset Demo must restore default services catalog');
console.log('✓ E2E Flow 7 PASSED: Tab 04 KYC/KYB client onboarding, 1-click billing bridge, custom service catalog, contracting to Treasury & reset.');

console.log('\nALL E2E SYSTEM BEHAVIORAL FLOWS PASSED WITH ZERO ERRORS!');
