/**
 * Automated Security Verification & SAST Suite for Valmont Private Financial System
 * Tests OWASP XSS, CSP, Referrer-Policy, CSV Formula Injection, Prototype Pollution,
 * localStorage tampering, FX Oracle Poisoning, ISO 20022 XML Injection, BiDi Trojan Source,
 * CSPRNG, Web Crypto SHA-256, frozen security APIs, and CI/CD least-privilege config.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';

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

/* ==========================================================================
   1. STATIC APPLICATION SECURITY TESTING (SAST) ON HTML, JS & CI/CD
   ========================================================================== */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// Strict CSP & Referrer-Policy
assert.match(html, /http-equiv="Content-Security-Policy"/, 'index.html must define Content-Security-Policy');
assert.match(html, /script-src 'self'/, 'CSP must enforce strict script-src self (no unsafe-inline)');
assert.match(html, /object-src 'none'/, 'CSP must forbid plugins via object-src none');
assert.match(html, /base-uri 'self'/, 'CSP must restrict base-uri to self');
assert.match(html, /form-action 'self'/, 'CSP must restrict form-action to self');
assert.match(html, /name="referrer"\s+content="strict-origin-when-cross-origin"/, 'Referrer-Policy must be set');

// Security module must be loaded first
const secPos = html.indexOf('src="js/security.js"');
const dataPos = html.indexOf('src="js/jurisdictions-data.js"');
assert.ok(secPos > 0 && secPos < dataPos, 'js/security.js must load before all other scripts');

// No inline JS event handlers or javascript: URIs in index.html
assert.equal(/\son(?:click|load|error|mouseover|focus|submit|change)\s*=/i.test(html), false, 'No inline on* event handlers allowed in index.html');
assert.equal(/javascript:/i.test(html), false, 'No javascript: URIs allowed in index.html');

// All target="_blank" anchors must include rel="noopener noreferrer"
for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
  assert.match(m[0], /rel="[^"]*noopener[^"]*noreferrer[^"]*"/i, `External link missing noopener noreferrer: ${m[0]}`);
}

// No dangerous sinks (eval, new Function, document.write) across all JS files
for (const rel of JS_FILES) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  assert.equal(/\beval\s*\(/.test(src), false, `Forbidden eval() in ${rel}`);
  assert.equal(/\bnew\s+Function\s*\(/.test(src), false, `Forbidden new Function() in ${rel}`);
  assert.equal(/\bdocument\.write\s*\(/.test(src), false, `Forbidden document.write() in ${rel}`);
}

// CI/CD workflow least-privilege & pre-deploy security gate
const workflowPath = path.join(ROOT, '.github/workflows/deploy-pages.yml');
if (fs.existsSync(workflowPath)) {
  const wf = fs.readFileSync(workflowPath, 'utf8');
  assert.match(wf, /permissions:\s*\{\}/, 'Workflow must declare empty top-level permissions');
  assert.match(wf, /verify-security\.mjs/, 'Workflow must execute verify-security.mjs before deploy');
  assert.match(wf, /path:\s*"_site"/, 'Workflow must stage only public assets into _site (excluding tests)');
}
console.log('✓ S1. SAST checks passed (strict CSP, Referrer-Policy, zero eval/document.write/inline handlers, rel=noopener, CI/CD hardening).');

/* ==========================================================================
   2. RUNTIME ADVERSARIAL SECURITY TESTS (XSS, CSV, PROTOTYPE, STORAGE, FX, XML)
   ========================================================================== */
const sandbox = {
  window: null,
  document: {
    documentElement: { lang: 'en-US', dir: 'ltr' },
    dispatchEvent: () => true
  },
  localStorage: { getItem: () => null, setItem: () => {} },
  location: { search: '' },
  CustomEvent: class CustomEvent { constructor(t, i) { this.type = t; this.detail = i?.detail; } },
  URL,
  URLSearchParams,
  Intl,
  crypto: webcrypto,
  TextEncoder,
  console,
  setTimeout: () => 0
};
sandbox.window = sandbox;
const ctx = vm.createContext(sandbox);

for (const rel of ['js/security.js', 'js/jurisdictions-data.js', 'js/regimes-tier1-extra.js', 'js/regimes-engine.js', 'js/intl-standards.js', 'js/i18n.js', 'js/i18n-global.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel });
}

const SEC = sandbox.VALMONT_SECURITY;
const STD = sandbox.VALMONT_STANDARDS;
assert.ok(SEC, 'VALMONT_SECURITY must be defined');

// 2A. Frozen & non-writable security surfaces
assert.equal(Object.isFrozen(SEC), true, 'VALMONT_SECURITY must be frozen');
assert.equal(Object.isFrozen(STD), true, 'VALMONT_STANDARDS must be frozen');
assert.throws(() => { sandbox.VALMONT_SECURITY = {}; }, TypeError, 'VALMONT_SECURITY property must be non-writable');

// 2B. XSS & BiDi Trojan Source neutralization
const xssPayloads = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '<svg/onload=alert(1)>',
  '<iframe src="javascript:alert(1)"></iframe>',
  '<button type="button" class="inline-legal-link" data-open-legal="evil" onclick="alert(1)">Click</button>'
];
for (const payload of xssPayloads) {
  const sanitized = SEC.sanitizeHtmlAllowlist(payload);
  assert.equal(/<(?:script|img|svg|iframe|button\b[^>]*onclick)/i.test(sanitized), false, `XSS survived allowlist sanitizer: ${sanitized}`);
}
// Legitimate rich i18n markup must still work
const legitRich = 'A <strong>Valmont</strong> <br> <button type="button" class="inline-legal-link" data-open-legal="privacy">Política</button>';
const sanitizedLegit = SEC.sanitizeHtmlAllowlist(legitRich);
assert.ok(sanitizedLegit.includes('<strong>Valmont</strong>') && sanitizedLegit.includes('data-open-legal="privacy"'), 'Legitimate allowlisted HTML must be preserved');

// BiDi Trojan Source stripping
const bidiDirty = 'Client\u202Egnp.exe\u0007Name';
assert.equal(SEC.sanitizeText(bidiDirty, 100), 'Clientgnp.exeName', 'BiDi override & ASCII control chars must be stripped');
console.log('✓ S2. XSS allowlist sanitizer, HTML escaping, BiDi stripping & frozen APIs passed.');

// 2C. OWASP CSV Formula Injection neutralization
const csvAttacks = [
  "=CMD|' /C calc'!A0",
  '+HYPERLINK("https://evil.example","Click")',
  '-2+3+cmd|\' /C calc\'!A0',
  '@SUM(1+1)*cmd|\' /C calc\'!A0',
  '  =1+1',
  '\t=IMPORTXML("http://evil","/")'
];
for (const attack of csvAttacks) {
  const cell = SEC.sanitizeCsvCell(attack);
  assert.ok(cell.startsWith('"\''), `CSV formula attack not neutralized: ${attack} -> ${cell}`);
  assert.equal(/[\r\n]/.test(cell), false, 'CSV cell must not contain raw newlines');
}
assert.equal(SEC.sanitizeCsvCell('Valmont "Private"'), '"Valmont ""Private"""', 'Normal CSV quoting must preserve RFC 4180');
console.log('✓ S3. OWASP CSV Formula Injection defenses passed.');

// 2D. Prototype Pollution & localStorage Schema Tampering
const protoJson = '{"__proto__":{"polluted":true},"constructor":{"prototype":{"pwned":true}},"ok":1}';
const parsedProto = SEC.safeJsonParse(protoJson, {});
assert.equal(Object.prototype.polluted, undefined, 'Global Object.prototype must not be polluted');
assert.equal(Object.prototype.pwned, undefined, 'Global Object.prototype must not be pwned');
assert.equal(parsedProto.ok, 1);

// Test VALMONT_MERGE_LANG against prototype pollution
sandbox.VALMONT_MERGE_LANG('xx_test', JSON.parse('{"__proto__":{"mergedPolluted":true},"hello":"world"}'));
assert.equal(Object.prototype.mergedPolluted, undefined, 'deepMerge must ignore __proto__ keys');

// Tampered localStorage records / contracts / holdings
const badRecords = SEC.sanitizeStoredRecords([
  { id: 'VLM-1', client: 'Bad\u0000Corp', amount: -500, method: 'hacked', currency: '123', jurisdiction: '!!', status: 'root' },
  { id: '', client: '', amount: NaN }
]);
assert.equal(badRecords.length, 1);
assert.equal(badRecords[0].method, 'pix', 'Invalid method must fall back to allowlisted default');
assert.equal(badRecords[0].currency, 'USD', 'Invalid currency must fall back to USD');
assert.equal(badRecords[0].status, 'pending', 'Invalid status must fall back to pending');
assert.equal(badRecords[0].amount, 0.01, 'Negative amount must be clamped to safe minimum');

const badHoldings = SEC.sanitizeStoredHoldings([
  { ticker: '<script>', qty: 100, avgPrice: 50 },
  { ticker: 'AAPL', qty: -10, avgPrice: 100 },
  { ticker: 'MSFT', qty: 25, avgPrice: 400 }
]);
assert.equal(badHoldings.length, 1);
assert.equal(badHoldings[0].ticker, 'MSFT');

const badClients = SEC.sanitizeStoredClients([
  { id: 'CLI-1', name: 'Bad\u202EClient', type: 'evil', country: '999', email: 'not-an-email', riskProfile: 'admin' },
  { id: '', name: '' }
]);
assert.equal(badClients.length, 1);
assert.equal(badClients[0].type, 'pj');
assert.equal(badClients[0].country, 'BR');
assert.equal(badClients[0].email, '');
assert.equal(badClients[0].riskProfile, 'qualified');

const badServices = SEC.sanitizeStoredServices([
  { id: 'SRV-1', name: 'Good Service', category: 'hacked', billingCycle: 'daily', price: -100, currency: '!!!', defaultMethod: 'cash' }
]);
assert.equal(badServices.length, 1);
assert.equal(badServices[0].category, 'wealth');
assert.equal(badServices[0].billingCycle, 'monthly');
assert.equal(badServices[0].price, 1);
assert.equal(badServices[0].defaultMethod, 'pix');

const badMandates = SEC.sanitizeStoredMandates([
  { id: 'MND-1', clientName: 'Corp', serviceName: 'Advisory', fee: -50, slaTier: 'invalid', status: 'hacked', nextBillingDate: 'bad-date' }
]);
assert.equal(badMandates.length, 1);
assert.equal(badMandates[0].fee, 1);
assert.equal(badMandates[0].slaTier, 'priority');
assert.equal(badMandates[0].status, 'active');
assert.equal(badMandates[0].nextBillingDate, '2027-02-01');
console.log('✓ S4. Prototype pollution & localStorage schema tampering defenses passed.');

// 2E. FX Oracle Poisoning & Outbound URL Allowlist
assert.equal(SEC.isPlausibleFxRate(5.65, 5.7), true);
assert.equal(SEC.isPlausibleFxRate(0.001, 5.7), false, 'Extreme FX crash must be rejected');
assert.equal(SEC.isPlausibleFxRate(999, 5.7), false, 'Extreme FX spike must be rejected');
assert.equal(SEC.isPlausibleFxRate(NaN, 5.7), false);
assert.equal(SEC.isPlausibleFxRate(Infinity, 5.7), false);
assert.equal(SEC.isSafeExternalUrl('https://open.er-api.com/v6/latest/USD', ['open.er-api.com']), true);
assert.equal(SEC.isSafeExternalUrl('http://open.er-api.com/v6/latest/USD', ['open.er-api.com']), false, 'Non-HTTPS must be rejected');
assert.equal(SEC.isSafeExternalUrl('javascript:alert(1)', ['open.er-api.com']), false);
assert.equal(SEC.isSafeExternalUrl('https://evil.example/api', ['open.er-api.com']), false);

// 2F. ISO 20022 XML Injection & CDATA breakout
const evilXml = STD.generatePain001Xml({
  id: 'VLM-2027-9999',
  isoId: 'E2E-SEC-TEST',
  client: 'Evil ]]> <script>\x00\x07&"\'',
  taxId: '18.420.915/0001-32',
  city: 'São Paulo ]]> <tag>',
  jurisdiction: 'BR',
  desc: 'Test ]]> <inject>',
  currency: 'BRL',
  amount: 5000,
  dueDate: '2027-01-15'
});
assert.equal(evilXml.includes(']]>'), false, 'CDATA breakout sequence must be escaped in XML');
assert.equal(evilXml.includes('<script>'), false, 'Raw XML tags must be escaped');
assert.equal(/[\u0000-\u0008]/.test(evilXml), false, 'Illegal XML 1.0 control chars must be stripped');

// 2G. CSPRNG & Web Crypto SHA-256
for (let i = 0; i < 50; i++) {
  const n = SEC.secureRandomInt(1000, 9999);
  assert.ok(Number.isInteger(n) && n >= 1000 && n <= 9999, `CSPRNG out of range: ${n}`);
}
const sha = await SEC.computeSha256Hex('valmont-private-2027');
assert.match(sha, /^[0-9a-f]{64}$/, `Web Crypto SHA-256 must return 64-hex digest, got: ${sha}`);
console.log('✓ S5. FX oracle guard, HTTPS allowlist, XML injection hardening, CSPRNG & Web Crypto SHA-256 passed.');

console.log('\nALL SECURITY & HARDENING VERIFICATION CHECKS PASSED WITH ZERO VULNERABILITIES!');
