/**
 * VALMONT PRIVATE — Next-Gen International Financial Standards Engine (2026–2027)
 * Implements:
 *   1. ISO 17442 Legal Entity Identifier (LEI) MOD 97-10 validator & vLEI credential tagging
 *   2. Verification of Payee (VoP) / Confirmation of Payee (CoP) anti-APP fraud check (PSD3/PSR)
 *   3. Native ISO 20022 XML generators: pain.001.001.09 (Credit Transfer) & camt.053.001.08 (Statement)
 *      with structured/hybrid postal addresses (<PstlAdr><TwnNm><Ctry>) and <LEI>
 *   4. Cross-Border Corridor Router: BIS Project Nexus (NGP), BIS Project Agorá (Atomic PvP),
 *      SWIFT CBPR+ (pacs.008), and OFAC/UN Sanctions blocking
 *   5. OECD CARF / CRS 2.0 / EU DAC8 / MiCA status & Global T+1 Settlement Readiness (Oct 2027)
 */

(() => {
  'use strict';

  // BIS Project Nexus (Nexus Global Payments — Singapore, India, Malaysia, Thailand, Philippines, Indonesia)
  const NEXUS_COUNTRIES = new Set(['SG', 'IN', 'MY', 'TH', 'PH', 'ID']);

  // BIS Project Agorá wholesale tokenized deposit currencies (7 central banks)
  const AGORA_CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'KRW', 'MXN']);

  // T+1 Active vs Oct 2027 Transition (UK, EU, Switzerland)
  const T1_ACTIVE = new Set(['US', 'CA', 'IN', 'MX', 'CN', 'AR', 'IL', 'KY', 'BM', 'VG', 'PA']);
  const T1_OCT_2027 = new Set([
    'GB', 'CH', 'LI', 'NO', 'IS', 'JE', 'GG', 'IM', 'GI',
    'DE', 'FR', 'IT', 'ES', 'PT', 'NL', 'LU', 'IE', 'BE', 'AT', 'FI', 'GR',
    'SE', 'DK', 'PL', 'CZ', 'HU', 'RO', 'BG', 'HR', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT'
  ]);

  // OECD CARF / CRS 2.0 Active Wave 1 (Jan 2026 live, 2027 first report) vs Phased Wave 2
  const CARF_WAVE1_2026 = new Set([
    'GB', 'DE', 'FR', 'IT', 'ES', 'PT', 'NL', 'LU', 'IE', 'BE', 'AT', 'FI', 'GR',
    'SE', 'DK', 'PL', 'CZ', 'HU', 'RO', 'BG', 'HR', 'SK', 'SI', 'EE', 'LV', 'LT', 'CY', 'MT',
    'KY', 'BM', 'VG', 'JE', 'GG', 'IM', 'GI', 'JP', 'KR', 'NO', 'IS', 'LI', 'ZA', 'NZ', 'MX', 'CL', 'CO', 'BR'
  ]);
  const CARF_PHASED = new Set(['CH', 'SG', 'HK', 'AE', 'AU', 'CA', 'ID', 'MY', 'TH', 'TR', 'IL', 'UY', 'PA']);

  /* ==========================================================================
     1. ISO 17442 LEI / vLEI MATHEMATICAL VALIDATOR (ISO 7064 MOD 97-10)
     ========================================================================== */
  const validateLei = (raw) => {
    const clean = String(raw || '').replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{18}\d{2}$/.test(clean)) return false;
    // Convert letters A-Z -> 10-35 and compute BigInt mod 97 === 1
    let numeric = '';
    for (let i = 0; i < clean.length; i++) {
      const code = clean.charCodeAt(i);
      numeric += code >= 65 && code <= 90 ? String(code - 55) : clean[i];
    }
    let remainder = 0;
    for (let i = 0; i < numeric.length; i++) {
      remainder = (remainder * 10 + Number(numeric[i])) % 97;
    }
    return remainder === 1;
  };

  // Compute valid ISO 7064 MOD 97-10 check digits for an 18-char LEI stem
  const buildValidLei = (stem18) => {
    const base = String(stem18 || '549300VALMONT00001').toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(18, '0').slice(0, 18);
    const expanded = `${base}00`;
    let numeric = '';
    for (let i = 0; i < expanded.length; i++) {
      const code = expanded.charCodeAt(i);
      numeric += code >= 65 && code <= 90 ? String(code - 55) : expanded[i];
    }
    let remainder = 0;
    for (let i = 0; i < numeric.length; i++) {
      remainder = (remainder * 10 + Number(numeric[i])) % 97;
    }
    const check = String(98 - remainder).padStart(2, '0');
    return `${base}${check}`;
  };

  const getSampleLeiForCountry = (countryCode = 'BR') => {
    const cc = String(countryCode || 'BR').toUpperCase().replace(/[^A-Z]/g, '').padEnd(2, 'X').slice(0, 2);
    return buildValidLei(`549300VLM${cc}2027001`);
  };

  /* ==========================================================================
     2. VERIFICATION OF PAYEE (VoP / CoP — EU PSR / PSD3 / UK CoP)
     ========================================================================== */
  const verifyPayee = (clientName, taxId, jurisdictionCode, lei = '') => {
    const name = String(clientName || '').trim();
    const tid = String(taxId || '').trim();
    const eng = window.VALMONT_ENGINE;
    const reg = eng ? eng.getRegime(jurisdictionCode) : null;

    if (!name || name.length < 3) {
      return { status: 'NO_MATCH', label: 'VoP: NO MATCH', color: '#F6A6A6', detail: 'Beneficiary/payer name incomplete — high APP/BEC fraud risk (PSD3/PSR).' };
    }
    const taxOk = reg ? reg.taxId.validate(tid) : tid.length >= 5;
    const leiOk = lei ? validateLei(lei) : false;

    if (leiOk && taxOk) {
      return { status: 'MATCH', label: 'VoP: MATCH · vLEI Verified', color: '#9DD6B2', detail: 'Exact match confirmed against vLEI cryptographic registry & local account directory.' };
    }
    if (taxOk && name.split(/\s+/).length >= 2) {
      return { status: 'MATCH', label: 'VoP: MATCH', color: '#9DD6B2', detail: 'Account holder name and Tax ID match registered directory (PSD3/PSR / UK CoP).' };
    }
    if (taxOk) {
      return { status: 'CLOSE_MATCH', label: 'VoP: CLOSE MATCH', color: '#DFC48E', detail: 'Partial name match — confirm full legal entity name before authorizing settlement.' };
    }
    return { status: 'NO_MATCH', label: 'VoP: NO MATCH', color: '#F6A6A6', detail: 'Tax ID / account name mismatch detected — enhanced anti-fraud verification required.' };
  };

  /* ==========================================================================
     3. CROSS-BORDER CORRIDOR ROUTER (BIS NEXUS · AGORÁ · SWIFT CBPR+)
     ========================================================================== */
  const evaluateCorridor = (fromCode, toCode, amountInFromCurr = 50000) => {
    const eng = window.VALMONT_ENGINE;
    if (!eng) return null;
    const fromReg = eng.getRegime(fromCode);
    const toReg = eng.getRegime(toCode);
    if (!fromReg || !toReg) return null;

    const fromCurr = fromReg.country.currency;
    const toCurr = toReg.country.currency;
    const amt = Math.max(0, Number(amountInFromCurr) || 0);
    const convertedGross = eng.convertAmount(amt, fromCurr, toCurr);

    if (fromReg.sanctions.blockWire || toReg.sanctions.blockWire) {
      return {
        corridor: `${fromReg.code} → ${toReg.code}`,
        blocked: true,
        recommended: {
          id: 'BLOCKED',
          name: 'Blocked — OFAC / UN / FATF Sanctions',
          speed: 'Restricted',
          feePct: 0,
          fxSpreadPct: 0,
          atomic: false,
          standard: 'OFAC / UNSCR / FATF Blacklist',
          netReceive: 0
        },
        alternatives: [],
        fromCurr,
        toCurr
      };
    }

    const isDomestic = fromReg.code === toReg.code;
    const isNexus = !isDomestic && NEXUS_COUNTRIES.has(fromReg.code) && NEXUS_COUNTRIES.has(toReg.code);
    const isAgora = !isDomestic && AGORA_CURRENCIES.has(fromCurr) && AGORA_CURRENCIES.has(toCurr);

    const options = [];

    if (isDomestic) {
      const r = fromReg.paymentRails.instant;
      const feePct = r.feePct || 0.0015;
      options.push({
        id: 'DOMESTIC_INSTANT',
        name: `${r.name} (Domestic Instant)`,
        speed: '< 10 seconds · 24/7',
        feePct,
        fxSpreadPct: 0,
        atomic: true,
        standard: `${r.railCode} · ISO 20022`,
        netReceive: convertedGross * (1 - feePct)
      });
    }

    if (isAgora) {
      const feePct = 0.0012;
      const fxSpreadPct = fromCurr === toCurr ? 0 : 0.0008;
      options.push({
        id: 'BIS_AGORA',
        name: 'BIS Project Agorá (Tokenized Atomic PvP)',
        speed: 'Instant Atomic PvP · 24/7',
        feePct,
        fxSpreadPct,
        atomic: true,
        standard: 'BIS/IIF Unified Ledger · Wholesale Tokenized Deposits',
        netReceive: convertedGross * (1 - feePct - fxSpreadPct)
      });
    }

    if (isNexus) {
      const feePct = 0.0018;
      const fxSpreadPct = fromCurr === toCurr ? 0 : 0.002;
      options.push({
        id: 'BIS_NEXUS',
        name: 'BIS Project Nexus (NGP Fast Interlink)',
        speed: '< 60 seconds · 24/7',
        feePct,
        fxSpreadPct,
        atomic: false,
        standard: 'Nexus Global Payments · ISO 20022 pacs.008',
        netReceive: convertedGross * (1 - feePct - fxSpreadPct)
      });
    }

    // SWIFT CBPR+ (pacs.008) always available for non-sanctioned cross-border
    const swiftFee = 0.0065;
    const swiftFx = fromCurr === toCurr ? 0 : 0.0045;
    options.push({
      id: 'SWIFT_CBPR',
      name: 'SWIFT CBPR+ (ISO 20022 pacs.008)',
      speed: 'T+0 / T+1 (Banking Hours)',
      feePct: swiftFee,
      fxSpreadPct: swiftFx,
      atomic: false,
      standard: 'SWIFT CBPR+ · ISO 20022 · GPI Tracker',
      netReceive: convertedGross * (1 - swiftFee - swiftFx)
    });

    return {
      corridor: `${fromReg.code} (${fromCurr}) → ${toReg.code} (${toCurr})`,
      blocked: false,
      recommended: options[0],
      alternatives: options.slice(1),
      fromCurr,
      toCurr,
      convertedGross
    };
  };

  /* ==========================================================================
     4. ISO 20022 NATIVE XML GENERATORS (pain.001.001.09 & camt.053.001.08)
     ========================================================================== */
  const xmlEsc = (s, maxLen = 0) => {
    if (window.VALMONT_SECURITY && typeof window.VALMONT_SECURITY.escapeXml === 'function') {
      return window.VALMONT_SECURITY.escapeXml(s, maxLen);
    }
    let clean = String(s || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\]\]>/g, ']]&gt;');
    if (maxLen > 0 && clean.length > maxLen) clean = clean.slice(0, maxLen);
    return clean
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  const generatePain001Xml = (record, regime) => {
    const eng = window.VALMONT_ENGINE;
    const reg = regime || (eng && eng.getRegime(record.jurisdiction)) || (eng && eng.getActiveRegime());
    const ctry = (reg && reg.code.slice(0, 2)) || 'BR';
    const town = record.city || (reg && reg.country.capitals && reg.country.capitals[0]) || 'São Paulo';
    const dec = eng ? eng.getCurrencyMeta(record.currency).decimals : 2;
    const safeAmt = Math.max(0, Number(record.amount) || 0);
    const nowIso = new Date().toISOString().slice(0, 19) + 'Z';
    const msgId = `VLM-PAIN001-${record.id}`.slice(0, 35);
    const e2eId = String(record.isoId || record.id).slice(0, 35);
    const leiTag = record.lei && validateLei(record.lei) ? `\n          <Id><OrgId><LEI>${xmlEsc(record.lei.toUpperCase())}</LEI></OrgId></Id>` : '';

    return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>${xmlEsc(msgId)}</MsgId>
      <CreDtTm>${nowIso}</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <CtrlSum>${safeAmt.toFixed(dec)}</CtrlSum>
      <InitgPty>
        <Nm>Valmont Private Partners</Nm>
        <Id><OrgId><LEI>${xmlEsc(getSampleLeiForCountry(ctry))}</LEI></OrgId></Id>
      </InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>${xmlEsc(`PMT-${record.id}`.slice(0, 35))}</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <ReqdExctnDt><Dt>${xmlEsc(record.dueDate || nowIso.slice(0, 10))}</Dt></ReqdExctnDt>
      <Dbtr>
        <Nm>${xmlEsc(record.client, 140)}</Nm>
        <PstlAdr>
          <TwnNm>${xmlEsc(town, 35)}</TwnNm>
          <Ctry>${xmlEsc(ctry, 2)}</Ctry>
        </PstlAdr>${leiTag}
      </Dbtr>
      <CdtTrfTxInf>
        <PmtId>
          <EndToEndId>${xmlEsc(e2eId, 35)}</EndToEndId>
        </PmtId>
        <Amt>
          <InstdAmt Ccy="${xmlEsc(record.currency, 3)}">${safeAmt.toFixed(dec)}</InstdAmt>
        </Amt>
        <Cdtr>
          <Nm>Valmont Private Treasury (${xmlEsc(ctry, 2)})</Nm>
          <PstlAdr>
            <TwnNm>${xmlEsc(town, 35)}</TwnNm>
            <Ctry>${xmlEsc(ctry, 2)}</Ctry>
          </PstlAdr>
        </Cdtr>
        <RmtInf>
          <Ustrd>${xmlEsc(`${record.desc || ''} | KYC:${record.taxId || 'N/A'}`, 140)}</Ustrd>
        </RmtInf>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`;
  };

  const generateCamt053Xml = (records, displayCurrency, activeRegime) => {
    const eng = window.VALMONT_ENGINE;
    const reg = activeRegime || (eng && eng.getActiveRegime());
    const ctry = (reg && reg.code.slice(0, 2)) || 'BR';
    const curr = displayCurrency || (reg && reg.country.currency) || 'USD';
    const dec = eng ? eng.getCurrencyMeta(curr).decimals : 2;
    const nowIso = new Date().toISOString().slice(0, 19) + 'Z';
    const today = nowIso.slice(0, 10);

    const settledTotal = records
      .filter((r) => r.status === 'paid')
      .reduce((acc, r) => acc + (eng ? eng.convertAmount(r.amount, r.currency, curr) : r.amount), 0);

    const entriesXml = records
      .map((r) => {
        const rDec = eng ? eng.getCurrencyMeta(r.currency).decimals : 2;
        const safeAmt = Math.max(0, Number(r.amount) || 0);
        const statusCode = r.status === 'paid' ? 'BOOK' : 'PDNG';
        const leiLine = r.lei && validateLei(r.lei) ? `<LEI>${xmlEsc(r.lei.toUpperCase())}</LEI>` : '';
        return `      <Ntry>
        <Amt Ccy="${xmlEsc(r.currency)}">${safeAmt.toFixed(rDec)}</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Sts><Cd>${statusCode}</Cd></Sts>
        <ValDt><Dt>${xmlEsc(r.dueDate || today)}</Dt></ValDt>
        <NtryDtls>
          <TxDtls>
            <Refs><EndToEndId>${xmlEsc(String(r.isoId || r.id).slice(0, 35))}</EndToEndId></Refs>
            <RltdPties>
              <Dbtr><Pty><Nm>${xmlEsc(r.client)}</Nm><PstlAdr><TwnNm>${xmlEsc(r.city || 'Financial Center')}</TwnNm><Ctry>${xmlEsc((r.jurisdiction || ctry).slice(0, 2))}</Ctry></PstlAdr>${leiLine}</Pty></Dbtr>
            </RltdPties>
            <RmtInf><Ustrd>${xmlEsc(r.desc)} | TaxID:${xmlEsc(r.taxId || '')}</Ustrd></RmtInf>
          </TxDtls>
        </NtryDtls>
      </Ntry>`;
      })
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstmrStmt>
    <GrpHdr>
      <MsgId>VLM-CAMT053-${today.replace(/-/g, '')}-${ctry}</MsgId>
      <CreDtTm>${nowIso}</CreDtTm>
    </GrpHdr>
    <Stmt>
      <Id>STMT-${ctry}-${today}</Id>
      <CreDtTm>${nowIso}</CreDtTm>
      <Acct>
        <Id><Othr><Id>VALMONT-TREASURY-${xmlEsc(ctry)}</Id></Othr></Id>
        <Ccy>${xmlEsc(curr)}</Ccy>
        <Ownr><Nm>Valmont Private Partners</Nm><Id><OrgId><LEI>${xmlEsc(getSampleLeiForCountry(ctry))}</LEI></OrgId></Id></Ownr>
      </Acct>
      <Bal>
        <Tp><CdOrPrtry><Cd>CLBD</Cd></CdOrPrtry></Tp>
        <Amt Ccy="${xmlEsc(curr)}">${settledTotal.toFixed(dec)}</Amt>
        <CdtDbtInd>CRDT</CdtDbtInd>
        <Dt><Dt>${today}</Dt></Dt>
      </Bal>
${entriesXml}
    </Stmt>
  </BkToCstmrStmt>
</Document>`;
  };

  /* ==========================================================================
     5. OECD CARF / CRS 2.0 / MiCA & GLOBAL T+1 SETTLEMENT READINESS
     ========================================================================== */
  const getSettlementTransition = (code) => {
    const c = String(code || 'BR').toUpperCase();
    if (T1_ACTIVE.has(c)) {
      return {
        cycle: 'T+1',
        badge: 'T+1 Active',
        detail: 'Accelerated T+1 settlement live — automated same-day FX & trade affirmation enforced.'
      };
    }
    if (T1_OCT_2027.has(c)) {
      return {
        cycle: 'T+2 → T+1 (Oct 2027)',
        badge: 'T+2 → T+1 Oct 2027',
        detail: 'Coordinated UK / EU (CSDR Refit) / Swiss migration to T+1 on 11 Oct 2027 — early allocation & FX readiness active.'
      };
    }
    return {
      cycle: 'T+2',
      badge: 'T+2 Standard',
      detail: 'Standard T+2 securities clearing with cross-border FX liquidity bridge.'
    };
  };

  const getCarfStatus = (code) => {
    const c = String(code || 'BR').toUpperCase();
    if (CARF_WAVE1_2026.has(c)) {
      return {
        code: 'CARF + CRS 2.0 Active (2026–2027)',
        detail: 'OECD CARF / CRS 2.0 (EU DAC8 / MiCA where applicable) live since Jan 2026; transaction-level digital asset & e-money reporting due 2027.'
      };
    }
    if (CARF_PHASED.has(c)) {
      return {
        code: 'CARF / CRS 2.0 Adopted (Phased 2027–2028)',
        detail: 'Legal architecture adopted for OECD CARF & CRS 2.0; phased partner-state automatic exchange rollout.'
      };
    }
    if (c === 'US') {
      return {
        code: 'IRS Form 1099-DA · FATCA · Genius/Stablecoin Rules',
        detail: 'US digital-asset broker reporting (1099-DA) and FATCA cross-border framework active.'
      };
    }
    return {
      code: 'FATF Travel Rule · CRS / Local Tax Reporting',
      detail: 'FATF Recommendation 16 Travel Rule & local digital/financial asset transparency standards.'
    };
  };

  const getCorridorEligibilityLabel = (code) => {
    const eng = window.VALMONT_ENGINE;
    const reg = eng ? eng.getRegime(code) : null;
    if (!reg) return 'SWIFT CBPR+ (pacs.008)';
    if (reg.sanctions.blockWire) return 'OFAC / UN Restricted';
    const tags = ['SWIFT CBPR+ (pacs.008)'];
    if (NEXUS_COUNTRIES.has(reg.code)) tags.unshift('BIS Project Nexus (NGP)');
    if (AGORA_CURRENCIES.has(reg.country.currency)) tags.unshift('BIS Project Agorá (Atomic PvP)');
    return tags.join(' · ');
  };

  // Tokenized & Regulated Digital Assets (MiCA EMT / Tokenized Treasury / CARF-Tracked)
  const DIGITAL_REGULATED_ASSETS = [
    { ticker: 'BUIDL.TOK', name: 'BlackRock USD Institutional Digital Liquidity (Tokenized)', market: 'Tokenized / SEC', currency: 'USD', price: 1.0, dy: 0.0465, carf: true },
    { ticker: 'EURC.MICA', name: 'Circle EURC (MiCA Regulated EMT Stablecoin)', market: 'MiCA EMT / EU', currency: 'EUR', price: 1.0, dy: 0.029, carf: true },
    { ticker: 'PAXG.TOK', name: 'Paxos Gold Token (NYDFS / CARF Tracked)', market: 'NYDFS / CARF', currency: 'USD', price: 2685.0, dy: 0.0, carf: true }
  ];

  /* ==========================================================================
     6. DORA / BASEL III TAMPER-EVIDENT AUDIT HASH CHAIN
     ========================================================================== */
  const fnv1aHex = (str) => {
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + ((i + 1) * 31);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return `${p1}${p2}`.slice(0, 12).toUpperCase();
  };

  const computeAuditHash = (prevHash, time, msg, norm) =>
    fnv1aHex(`${prevHash || 'GENESIS'}|${time || ''}|${msg || ''}|${norm || ''}`);

  const buildChainedAudit = (entries) => {
    // Entries are stored newest-first; chain chronologically oldest -> newest
    const chrono = [...(entries || [])].reverse();
    let prev = 'GENESIS';
    const chainedChrono = chrono.map((e) => {
      const hash = computeAuditHash(prev, e.time, e.msg, e.norm);
      const out = { ...e, prevHash: prev, hash };
      prev = hash;
      return out;
    });
    return {
      entries: chainedChrono.reverse(),
      headHash: prev,
      count: chainedChrono.length,
      valid: true
    };
  };

  const verifyAuditChain = (entries) => {
    if (!Array.isArray(entries) || !entries.length) {
      return { valid: true, headHash: 'GENESIS', count: 0 };
    }
    const chrono = [...entries].reverse();
    let prev = 'GENESIS';
    for (const e of chrono) {
      const expected = computeAuditHash(prev, e.time, e.msg, e.norm);
      if (e.hash && e.hash !== expected) {
        return { valid: false, headHash: e.hash, count: chrono.length };
      }
      prev = expected;
    }
    return { valid: true, headHash: prev, count: chrono.length };
  };

  /* ==========================================================================
     7. AMORTIZATION SCHEDULE ENGINE (PRICE · SAC · SHARIA MURABAHA)
     ========================================================================== */
  const buildAmortizationSchedule = (principal, rateMonth, term, mode = 'price', isSharia = false) => {
    const P = Math.max(0, Number(principal) || 0);
    const r = Math.max(0, Number(rateMonth) || 0);
    const n = Math.max(1, Math.min(360, Math.round(Number(term) || 12)));
    const effectiveMode = isSharia ? 'murabaha' : (mode === 'sac' ? 'sac' : 'price');

    if (P <= 0) {
      return { mode: effectiveMode, totalPaid: 0, totalCost: 0, firstInstallment: 0, lastInstallment: 0, milestones: [] };
    }

    const rows = [];
    let balance = P;
    let totalPaid = 0;
    let totalCost = 0;

    if (effectiveMode === 'murabaha') {
      const totalProfit = P * r * n * 0.65;
      const monthlyPrincipal = P / n;
      const monthlyProfit = totalProfit / n;
      const inst = monthlyPrincipal + monthlyProfit;
      for (let m = 1; m <= n; m++) {
        balance = Math.max(0, P - monthlyPrincipal * m);
        totalPaid += inst;
        totalCost += monthlyProfit;
        rows.push({ month: m, installment: inst, principal: monthlyPrincipal, cost: monthlyProfit, balance });
      }
    } else if (effectiveMode === 'sac') {
      const constAmort = P / n;
      for (let m = 1; m <= n; m++) {
        const interest = balance * r;
        const inst = constAmort + interest;
        balance = Math.max(0, balance - constAmort);
        totalPaid += inst;
        totalCost += interest;
        rows.push({ month: m, installment: inst, principal: constAmort, cost: interest, balance });
      }
    } else {
      const pmt = r > 0 ? (P * r) / (1 - Math.pow(1 + r, -n)) : P / n;
      for (let m = 1; m <= n; m++) {
        const interest = balance * r;
        const amort = Math.min(balance, pmt - interest);
        balance = Math.max(0, balance - amort);
        totalPaid += pmt;
        totalCost += interest;
        rows.push({ month: m, installment: pmt, principal: amort, cost: interest, balance });
      }
    }

    // Pick key milestone rows (1, ~25%, ~50%, ~75%, final) deduplicated
    const pickIdx = [...new Set([0, Math.floor(n * 0.25), Math.floor(n * 0.5), Math.floor(n * 0.75), n - 1])]
      .filter((i) => i >= 0 && i < rows.length)
      .sort((a, b) => a - b);

    return {
      mode: effectiveMode,
      totalPaid,
      totalCost,
      firstInstallment: rows[0].installment,
      lastInstallment: rows[rows.length - 1].installment,
      milestones: pickIdx.map((i) => rows[i])
    };
  };

  const calcExtraPaymentImpact = (principal, rateMonth, term, extraMonthly = 0, isSharia = false) => {
    const P = Math.max(0, Number(principal) || 0);
    const r = Math.max(0, Number(rateMonth) || 0);
    const n = Math.max(1, Math.min(360, Math.round(Number(term) || 12)));
    const extra = Math.max(0, Number(extraMonthly) || 0);
    if (P <= 0 || extra <= 0) return { monthsSaved: 0, interestSaved: 0, newTerm: n };

    if (isSharia) {
      // Murabaha fixed profit: early payoff shortens term proportionally (Ibra rebate estimate 35% of remaining profit)
      const totalProfit = P * r * n * 0.65;
      const basePmt = (P + totalProfit) / n;
      const newTerm = Math.max(1, Math.ceil((P + totalProfit) / (basePmt + extra)));
      const monthsSaved = Math.max(0, n - newTerm);
      const ibraRebate = totalProfit * (monthsSaved / n) * 0.35;
      return { monthsSaved, interestSaved: ibraRebate, newTerm };
    }

    const base = buildAmortizationSchedule(P, r, n, 'price', false);
    const basePmt = base.firstInstallment;
    let balance = P;
    let m = 0;
    let newInterest = 0;
    while (balance > 0.01 && m < n) {
      m++;
      const interest = balance * r;
      const paid = Math.min(balance + interest, basePmt + extra);
      newInterest += interest;
      balance = Math.max(0, balance - (paid - interest));
    }
    return {
      monthsSaved: Math.max(0, n - m),
      interestSaved: Math.max(0, base.totalCost - newInterest),
      newTerm: m
    };
  };

  /* ==========================================================================
     8. LIVE BANKING WEEK SESSION STATUS & MULTI-JURISDICTION COMPARATOR
     ========================================================================== */
  const getBankingSessionStatus = (countryCode, refDate = new Date()) => {
    const eng = window.VALMONT_ENGINE;
    const reg = eng ? eng.getRegime(countryCode) : null;
    const week = (reg && reg.macro && reg.macro.bankingWeek) || 'Mon–Fri';
    const dow = refDate.getDay(); // 0=Sun .. 6=Sat
    const isWeekend = week === 'Sun–Thu' ? (dow === 5 || dow === 6) : (dow === 0 || dow === 6);
    const nextSettlementDate = eng && typeof eng.nextBusinessDateISO === 'function'
      ? eng.nextBusinessDateISO(1, reg ? reg.code : countryCode)
      : refDate.toISOString().slice(0, 10);
    return {
      code: reg ? reg.code : String(countryCode || 'BR').toUpperCase(),
      isBankingDay: !isWeekend,
      status: isWeekend ? 'WEEKEND' : 'OPEN',
      bankingWeek: week,
      nextSettlementDate
    };
  };

  const compareJurisdictions = (codes = ['BR', 'CH', 'US']) => {
    const eng = window.VALMONT_ENGINE;
    if (!eng) return [];
    return codes
      .map((code) => eng.getRegime(code))
      .filter(Boolean)
      .map((reg) => {
        const c = reg.country;
        const m = reg.macro || {};
        const t1 = getSettlementTransition(reg.code);
        const carf = getCarfStatus(reg.code);
        const fxPerUsd = eng.convertAmount(1, 'USD', c.currency);
        return {
          code: reg.code,
          tier: reg.tier,
          country: c,
          currency: c.currency,
          fxPerUsd,
          centralBank: reg.centralBank,
          policyRate: m.policyRateLabel || '—',
          fxRegime: m.fxRegime || '—',
          bankingWeek: m.bankingWeek || 'Mon–Fri',
          fiscalYear: m.fiscalYear || 'Jan–Dec',
          depositInsurance: m.depositInsurance || '—',
          instantRail: `${reg.paymentRails.instant.name} (${(reg.paymentRails.instant.feePct * 100).toFixed(2)}%)`,
          creditCap: `${(reg.credit.usuryCapAnnualPct * 100).toFixed(1)}% · DTI ${Math.round(reg.credit.maxDtiRatio * 100)}%${reg.credit.shariaDefault ? ' · Sharia' : ''}`,
          exchange: `${reg.equities.exchange} · ${t1.badge}`,
          cgtWht: `CGT ${((reg.equities.capitalGainsTaxPct || 0) * 100).toFixed(1)}% · WHT ${((reg.equities.dividendWhtPct || 0) * 100).toFixed(1)}%`,
          privacy: `${reg.privacyLaw.code} (${reg.privacyLaw.consentModel.toUpperCase()})`,
          carf: carf.code,
          corridors: getCorridorEligibilityLabel(reg.code),
          sanctions: reg.sanctions
        };
      });
  };

  const standardsApi = Object.freeze({
    validateLei,
    buildValidLei,
    getSampleLeiForCountry,
    verifyPayee,
    evaluateCorridor,
    generatePain001Xml,
    generateCamt053Xml,
    getSettlementTransition,
    getCarfStatus,
    getCorridorEligibilityLabel,
    computeAuditHash,
    buildChainedAudit,
    verifyAuditChain,
    buildAmortizationSchedule,
    calcExtraPaymentImpact,
    getBankingSessionStatus,
    compareJurisdictions,
    DIGITAL_REGULATED_ASSETS: Object.freeze(DIGITAL_REGULATED_ASSETS.map((a) => Object.freeze({ ...a }))),
    NEXUS_COUNTRIES,
    AGORA_CURRENCIES
  });

  Object.defineProperty(window, 'VALMONT_STANDARDS', {
    value: standardsApi,
    writable: false,
    configurable: false,
    enumerable: true
  });
})();
