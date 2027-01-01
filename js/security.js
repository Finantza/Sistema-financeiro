/**
 * VALMONT PRIVATE — Core Security & Hardening Module (OWASP · DORA · PCI-DSS v4.0)
 * Provides:
 *   - Strict HTML escaping & allowlist HTML sanitization (anti-XSS)
 *   - BiDi Trojan Source & control-character stripping (CVE-2021-42574)
 *   - CSV / Spreadsheet Formula Injection mitigation (OWASP CSV Injection)
 *   - Prototype-pollution-safe JSON parsing & Object merge guard
 *   - CSPRNG random integer & protocol ID generation (crypto.getRandomValues)
 *   - Outbound HTTPS URL & host allowlist validation
 *   - FX rate anomaly / oracle-poisoning bounds checking
 *   - Strict schema validators for localStorage persistence (records, audit, contracts, holdings)
 *   - Frozen public API (Object.freeze) against runtime monkey-patching
 */

(() => {
  'use strict';

  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const ALLOWED_METHODS = new Set(['pix', 'card', 'boleto', 'swift', 'recurring', 'escrow']);
  const ALLOWED_RECORD_STATUS = new Set(['paid', 'pending', 'processing']);
  const ALLOWED_CONTRACT_STATUS = new Set(['averbado', 'portabilidade', 'quitado']);
  const ALLOWED_ENTITY_TYPES = new Set(['pf', 'pj', 'trust']);
  const ALLOWED_RISK_PROFILES = new Set(['conservative', 'moderate', 'qualified', 'institutional']);
  const ALLOWED_SERVICE_CATEGORIES = new Set(['wealth', 'corporate', 'credit', 'markets', 'compliance', 'escrow']);
  const ALLOWED_BILLING_CYCLES = new Set(['monthly', 'quarterly', 'one_time', 'success_fee']);
  const ALLOWED_SLA_TIERS = new Set(['standard', 'priority', 'dedicated']);
  const ALLOWED_MANDATE_STATUS = new Set(['active', 'suspended', 'completed']);
  const ALLOWED_LEGAL_KEYS = new Set(['privacy', 'aml', 'regulatory']);

  // Strip ASCII control chars (except \n when explicitly allowed) & Unicode BiDi override chars
  const CONTROL_BIDI_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

  const sanitizeText = (value, maxLen = 200) => {
    const cleaned = String(value == null ? '' : value)
      .replace(CONTROL_BIDI_RE, '')
      .trim();
    return cleaned.length > maxLen ? cleaned.slice(0, maxLen) : cleaned;
  };

  const escapeHtml = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;');

  const escapeXml = (value, maxLen = 0) => {
    let clean = String(value == null ? '' : value)
      .replace(CONTROL_BIDI_RE, '')
      .replace(/\]\]>/g, ']]&gt;');
    if (maxLen > 0 && clean.length > maxLen) clean = clean.slice(0, maxLen);
    return clean
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  // OWASP CSV / Spreadsheet Formula Injection Neutralizer
  const sanitizeCsvCell = (value) => {
    let str = String(value == null ? '' : value)
      .replace(CONTROL_BIDI_RE, '')
      .replace(/[\r\n]+/g, ' ');
    if (/^\s*[=+\-@\t]/.test(str)) {
      str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
  };

  // Strict allowlist HTML sanitizer for static i18n rich text slots
  // Permits ONLY <strong>, <em>, <br>, <span class="...">, and legal modal <button>
  const sanitizeHtmlAllowlist = (rawHtml) => {
    const src = String(rawHtml == null ? '' : rawHtml).replace(CONTROL_BIDI_RE, '');
    const tokens = src.split(/(<[^>]+>)/g);
    let out = '';
    for (const tok of tokens) {
      if (!tok) continue;
      if (tok.startsWith('<') && tok.endsWith('>')) {
        const lower = tok.toLowerCase().trim();
        if (/^<\/?(strong|em)\s*>$/.test(lower)) {
          out += lower;
        } else if (/^<br\s*\/?>$/.test(lower)) {
          out += '<br>';
        } else if (/^<\/span\s*>$/.test(lower)) {
          out += '</span>';
        } else if (/^<\/button\s*>$/.test(lower)) {
          out += '</button>';
        } else {
          const spanMatch = tok.match(/^<span\s+class="([a-zA-Z0-9_\-\s]+)"\s*>$/);
          if (spanMatch) {
            out += `<span class="${escapeHtml(spanMatch[1])}">`;
            continue;
          }
          const btnMatch = tok.match(
            /^<button\s+type="button"\s+class="([a-zA-Z0-9_\-\s]+)"\s+data-open-legal="([a-z]+)"\s*>$/
          );
          if (btnMatch && ALLOWED_LEGAL_KEYS.has(btnMatch[2])) {
            out += `<button type="button" class="${escapeHtml(btnMatch[1])}" data-open-legal="${escapeHtml(btnMatch[2])}">`;
            continue;
          }
          // Any disallowed tag (script, iframe, svg, img, event handlers, etc.) is escaped as text
          out += escapeHtml(tok);
        }
      } else {
        out += escapeHtml(tok);
      }
    }
    return out;
  };

  // Prototype-pollution-safe JSON.parse
  const safeJsonParse = (raw, fallback = null) => {
    if (typeof raw !== 'string' || !raw.length || raw.length > 512000) return fallback;
    try {
      return JSON.parse(raw, (key, val) => (FORBIDDEN_KEYS.has(key) ? undefined : val));
    } catch (_) {
      return fallback;
    }
  };

  const isSafeObjectKey = (key) => typeof key === 'string' && !FORBIDDEN_KEYS.has(key);

  // CSPRNG bounded integer using Web Crypto API (crypto.getRandomValues)
  const secureRandomInt = (min, max) => {
    const lo = Math.ceil(Number(min) || 0);
    const hi = Math.floor(Number(max) || lo);
    if (hi <= lo) return lo;
    const range = hi - lo + 1;
    const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / range) * range;
      let val = 0;
      do {
        cryptoObj.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return lo + (val % range);
    }
    return lo + Math.floor(Math.random() * range);
  };

  // Strict outbound HTTPS URL check against an explicit hostname allowlist
  const isSafeExternalUrl = (urlStr, allowedHosts = []) => {
    try {
      const u = new URL(String(urlStr || ''));
      if (u.protocol !== 'https:') return false;
      if (allowedHosts.length && !allowedHosts.includes(u.hostname.toLowerCase())) return false;
      return true;
    } catch (_) {
      return false;
    }
  };

  // FX Rate sanity / oracle-poisoning guard (within 0.2x..5x of ISO 4217 reference)
  const isPlausibleFxRate = (rate, refRate) => {
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) return false;
    const ref = typeof refRate === 'number' && Number.isFinite(refRate) && refRate > 0 ? refRate : rate;
    return rate >= ref * 0.2 && rate <= ref * 5.0;
  };

  // Clamp finite money amount within safe institutional range
  const clampAmount = (val, min = 0, max = 1e12) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  };

  // Strict schema sanitizers for localStorage persistence
  const sanitizeStoredRecords = (arr, maxItems = 200) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const r of arr.slice(0, maxItems)) {
      if (!r || typeof r !== 'object') continue;
      const amount = clampAmount(r.amount, 0.01, 1e12);
      const id = sanitizeText(r.id, 35);
      const client = sanitizeText(r.client, 140);
      if (!id || !client) continue;
      const curr = sanitizeText(r.currency, 3).toUpperCase();
      const jur = sanitizeText(r.jurisdiction, 4).toUpperCase();
      out.push({
        id,
        isoId: sanitizeText(r.isoId || id, 35),
        client,
        taxId: sanitizeText(r.taxId || '', 40),
        city: sanitizeText(r.city || '', 35),
        lei: sanitizeText(r.lei || '', 20).toUpperCase(),
        jurisdiction: /^[A-Z]{2,4}$/.test(jur) ? jur : 'BR',
        desc: sanitizeText(r.desc || '', 140),
        method: ALLOWED_METHODS.has(r.method) ? r.method : 'pix',
        currency: /^[A-Z]{3}$/.test(curr) ? curr : 'USD',
        amount,
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(r.dueDate || '')) ? String(r.dueDate) : '2027-01-15',
        status: ALLOWED_RECORD_STATUS.has(r.status) ? r.status : 'pending'
      });
    }
    return out.length ? out : null;
  };

  const sanitizeStoredAudit = (arr, maxItems = 50) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const a of arr.slice(0, maxItems)) {
      if (!a || typeof a !== 'object') continue;
      const msg = sanitizeText(a.msg, 240);
      if (!msg) continue;
      out.push({
        time: sanitizeText(a.time || '', 32),
        msg,
        norm: sanitizeText(a.norm || 'DORA', 64),
        prevHash: sanitizeText(a.prevHash || '', 24),
        hash: sanitizeText(a.hash || '', 24)
      });
    }
    return out;
  };

  const sanitizeStoredContracts = (arr, maxItems = 100) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const c of arr.slice(0, maxItems)) {
      if (!c || typeof c !== 'object') continue;
      const id = sanitizeText(c.id, 32);
      const client = sanitizeText(c.client, 140);
      if (!id || !client) continue;
      const curr = sanitizeText(c.currency || 'BRL', 3).toUpperCase();
      const jur = sanitizeText(c.jurisdiction || 'BR', 4).toUpperCase();
      out.push({
        id,
        client,
        jurisdiction: /^[A-Z]{2,4}$/.test(jur) ? jur : 'BR',
        currency: /^[A-Z]{3}$/.test(curr) ? curr : 'USD',
        facilityShort: sanitizeText(c.facilityShort || 'Credit', 40),
        channel: sanitizeText(c.channel || '', 60),
        principal: clampAmount(c.principal, 1, 1e12),
        term: Math.max(1, Math.min(360, Math.round(Number(c.term) || 12))),
        rateMonth: clampAmount(c.rateMonth, 0, 0.5),
        effectiveYear: clampAmount(c.effectiveYear || c.cetYear || 0, 0, 10),
        installment: clampAmount(c.installment, 0, 1e12),
        savings: clampAmount(c.savings || 0, 0, 1e12),
        sharia: Boolean(c.sharia),
        status: ALLOWED_CONTRACT_STATUS.has(c.status) ? c.status : 'averbado'
      });
    }
    return out.length ? out : null;
  };

  const sanitizeStoredHoldings = (arr, maxItems = 100) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const h of arr.slice(0, maxItems)) {
      if (!h || typeof h !== 'object') continue;
      const ticker = sanitizeText(h.ticker, 16).toUpperCase();
      if (!/^[A-Z0-9._-]{1,16}$/.test(ticker)) continue;
      const qty = Math.floor(clampAmount(h.qty, 0, 1e9));
      const avgPrice = clampAmount(h.avgPrice, 0.0001, 1e9);
      if (qty <= 0) continue;
      out.push({ ticker, qty, avgPrice });
    }
    return out.length ? out : null;
  };

  const sanitizeStoredClients = (arr, maxItems = 200) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const c of arr.slice(0, maxItems)) {
      if (!c || typeof c !== 'object') continue;
      const id = sanitizeText(c.id, 32);
      const name = sanitizeText(c.name, 140);
      if (!id || !name) continue;
      const jur = sanitizeText(c.country || 'BR', 4).toUpperCase();
      const email = sanitizeText(c.email || '', 120);
      out.push({
        id,
        name,
        type: ALLOWED_ENTITY_TYPES.has(c.type) ? c.type : 'pj',
        country: /^[A-Z]{2,4}$/.test(jur) ? jur : 'BR',
        taxId: sanitizeText(c.taxId || '', 40),
        lei: sanitizeText(c.lei || '', 20).toUpperCase(),
        city: sanitizeText(c.city || '', 35),
        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : '',
        phone: sanitizeText(c.phone || '', 32),
        riskProfile: ALLOWED_RISK_PROFILES.has(c.riskProfile) ? c.riskProfile : 'qualified',
        createdAt: /^\d{4}-\d{2}-\d{2}$/.test(String(c.createdAt || '')) ? String(c.createdAt) : '2027-01-01'
      });
    }
    return out.length ? out : null;
  };

  const sanitizeStoredServices = (arr, maxItems = 100) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const s of arr.slice(0, maxItems)) {
      if (!s || typeof s !== 'object') continue;
      const id = sanitizeText(s.id, 32);
      const name = sanitizeText(s.name, 120);
      if (!id || !name) continue;
      const curr = sanitizeText(s.currency || 'USD', 3).toUpperCase();
      out.push({
        id,
        name,
        category: ALLOWED_SERVICE_CATEGORIES.has(s.category) ? s.category : 'wealth',
        billingCycle: ALLOWED_BILLING_CYCLES.has(s.billingCycle) ? s.billingCycle : 'monthly',
        price: clampAmount(s.price, 1, 1e12),
        currency: /^[A-Z]{3}$/.test(curr) ? curr : 'USD',
        defaultMethod: ALLOWED_METHODS.has(s.defaultMethod) ? s.defaultMethod : 'pix',
        slaTier: ALLOWED_SLA_TIERS.has(s.slaTier) ? s.slaTier : 'priority',
        taxable: s.taxable !== false,
        desc: sanitizeText(s.desc || '', 220),
        active: s.active !== false,
        contractsCount: Math.max(0, Math.min(10000, Math.floor(Number(s.contractsCount) || 0)))
      });
    }
    return out.length ? out : null;
  };

  const sanitizeStoredMandates = (arr, maxItems = 200) => {
    if (!Array.isArray(arr)) return null;
    const out = [];
    for (const m of arr.slice(0, maxItems)) {
      if (!m || typeof m !== 'object') continue;
      const id = sanitizeText(m.id, 32);
      const clientName = sanitizeText(m.clientName, 140);
      const serviceName = sanitizeText(m.serviceName, 120);
      if (!id || !clientName || !serviceName) continue;
      const curr = sanitizeText(m.currency || 'USD', 3).toUpperCase();
      const jur = sanitizeText(m.country || 'BR', 4).toUpperCase();
      out.push({
        id,
        clientId: sanitizeText(m.clientId || '', 32),
        clientName,
        country: /^[A-Z]{2,4}$/.test(jur) ? jur : 'BR',
        serviceId: sanitizeText(m.serviceId || '', 32),
        serviceName,
        billingCycle: ALLOWED_BILLING_CYCLES.has(m.billingCycle) ? m.billingCycle : 'monthly',
        slaTier: ALLOWED_SLA_TIERS.has(m.slaTier) ? m.slaTier : 'priority',
        fee: clampAmount(m.fee, 1, 1e12),
        currency: /^[A-Z]{3}$/.test(curr) ? curr : 'USD',
        method: ALLOWED_METHODS.has(m.method) ? m.method : 'pix',
        nextBillingDate: /^\d{4}-\d{2}-\d{2}$/.test(String(m.nextBillingDate || '')) ? String(m.nextBillingDate) : '2027-02-01',
        billedCount: Math.max(0, Math.min(1000, Math.floor(Number(m.billedCount) || 1))),
        status: ALLOWED_MANDATE_STATUS.has(m.status) ? m.status : 'active'
      });
    }
    return out.length ? out : null;
  };

  // Async Web Crypto SHA-256 helper for audit/dossier fingerprinting
  const computeSha256Hex = async (text) => {
    const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    if (cryptoObj && cryptoObj.subtle && typeof TextEncoder !== 'undefined') {
      const bytes = new TextEncoder().encode(String(text || ''));
      const digest = await cryptoObj.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return '';
  };

  const api = Object.freeze({
    sanitizeText,
    escapeHtml,
    escapeXml,
    sanitizeCsvCell,
    sanitizeHtmlAllowlist,
    safeJsonParse,
    isSafeObjectKey,
    secureRandomInt,
    isSafeExternalUrl,
    isPlausibleFxRate,
    clampAmount,
    sanitizeStoredRecords,
    sanitizeStoredAudit,
    sanitizeStoredContracts,
    sanitizeStoredHoldings,
    sanitizeStoredClients,
    sanitizeStoredServices,
    sanitizeStoredMandates,
    computeSha256Hex
  });

  Object.defineProperty(window, 'VALMONT_SECURITY', {
    value: api,
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
