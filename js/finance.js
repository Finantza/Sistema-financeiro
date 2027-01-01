/**
 * VALMONT PRIVATE — Global Financial System, Receivables & Jurisdiction-Aware Compliance Engine
 * Dynamically adapts payment rails, ISO 4217 currencies, local taxes, Tax ID validation,
 * AML/CTR/EDD thresholds, OFAC/UN sanctions blocking, SCA authentication, bilingual receipts,
 * and regulatory CSV exports to any of the 248 jurisdictions in window.VALMONT_ENGINE.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'valmont_treasury_v3';
  const AUDIT_KEY = 'valmont_audit_v2';

  const DEFAULT_RECORDS = [
    {
      id: 'VLM-2026-8410',
      isoId: 'E2E-BR-VLM20261212-8410',
      client: 'Holding Alvorada Participações',
      taxId: '18.420.915/0001-32',
      jurisdiction: 'BR',
      desc: 'Gestão Patrimonial · Fee Trimestral Q4',
      method: 'pix',
      currency: 'BRL',
      amount: 145000,
      dueDate: '2026-12-12',
      status: 'paid'
    },
    {
      id: 'VLM-2026-8411',
      isoId: 'E2E-CH-VLM20261218-8411',
      client: 'Montclair Family Trust (Geneva)',
      taxId: 'CHE-419.820.311',
      jurisdiction: 'CH',
      desc: 'Cross-Border Offshore Structuring Advisory',
      method: 'swift',
      currency: 'CHF',
      amount: 38500,
      dueDate: '2026-12-18',
      status: 'paid'
    },
    {
      id: 'VLM-2026-8412',
      isoId: 'E2E-BR-VLM20270108-8412',
      client: 'Grupo Horizonte Industrial S.A.',
      taxId: '09.711.304/0001-88',
      jurisdiction: 'BR',
      desc: 'Mandato M&A · Retainer de Estruturação',
      method: 'boleto',
      currency: 'BRL',
      amount: 88000,
      dueDate: '2027-01-08',
      status: 'pending'
    },
    {
      id: 'VLM-2026-8413',
      isoId: 'E2E-DE-VLM20270115-8413',
      client: 'Rheinland Industrie Holding GmbH',
      taxId: 'DE294810221',
      jurisdiction: 'DE',
      desc: 'Escrow Settlement · M&A Closing Frankfurt',
      method: 'escrow',
      currency: 'EUR',
      amount: 64000,
      dueDate: '2027-01-15',
      status: 'processing'
    },
    {
      id: 'VLM-2026-8414',
      isoId: 'E2E-JP-VLM20261222-8414',
      client: 'Sakura Global Capital K.K.',
      taxId: '1010001084123',
      jurisdiction: 'JP',
      desc: 'Multi-Family Office · Retainer Tokyo',
      method: 'recurring',
      currency: 'JPY',
      amount: 1450000,
      dueDate: '2026-12-22',
      status: 'paid'
    },
    {
      id: 'VLM-2026-8415',
      isoId: 'E2E-GB-VLM20270105-8415',
      client: 'Mayfair Strategic Partners Ltd.',
      taxId: '4829104752',
      jurisdiction: 'GB',
      desc: 'Executive Advisory · Global Markets Intelligence',
      method: 'card',
      currency: 'GBP',
      amount: 12500,
      dueDate: '2027-01-05',
      status: 'pending'
    },
    {
      id: 'VLM-2026-8416',
      isoId: 'E2E-US-VLM20261227-8416',
      client: 'Sterling Capital Partners LLC',
      taxId: '98-7412055',
      jurisdiction: 'US',
      desc: 'Capital Structure & FedNow Treasury Mandate',
      method: 'swift',
      currency: 'USD',
      amount: 19500,
      dueDate: '2026-12-27',
      status: 'paid'
    }
  ];

  const DEFAULT_AUDIT = [
    {
      time: '2026-12-27 14:18 UTC',
      msg: 'VLM-2026-8416 · Sterling Capital Partners LLC (US) · SWIFT settled (FATCA/ISO 20022)',
      norm: 'ISO 20022 · FinCEN'
    },
    {
      time: '2026-12-22 10:05 UTC',
      msg: 'VLM-2026-8413 · Rheinland Industrie Holding (DE) · Flagged for EDD Escrow Review',
      norm: 'EU AMLD6 · BaFin'
    },
    {
      time: '2026-12-18 16:42 UTC',
      msg: 'VLM-2026-8411 · Montclair Family Trust (CH) · FINMA AMLA & CRS residency verified',
      norm: 'FINMA · OECD CRS'
    }
  ];

  const HISTORICAL_BASELINE_USD = [88000, 98000, 93500, 114000, 127500];

  /* ==========================================================================
     STATE & HELPERS
     ========================================================================== */
  let records = [];
  let auditLog = [];
  let displayCurrency = 'BRL';
  let activeCheckoutId = null;
  let activeRegionFilter = 'all';
  let toastTimer = null;

  const getEngine = () => window.VALMONT_ENGINE;
  const getStandards = () => window.VALMONT_STANDARDS;
  const getSec = () => window.VALMONT_SECURITY;

  const getLang = () => {
    const htmlLang = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
    const supported = window.VALMONT_SUPPORTED_LANGS || ['pt', 'en', 'es'];
    return supported.includes(htmlLang) ? htmlLang : 'pt';
  };

  const getDict = () => {
    const dict = window.VALMONT_I18N || {};
    return dict[getLang()] || dict.en || dict.pt || {};
  };

  const getP = () => getDict().platform || window.VALMONT_I18N?.en?.platform || window.VALMONT_I18N?.pt?.platform;
  const getC = () => getDict().compliance || window.VALMONT_I18N?.en?.compliance || window.VALMONT_I18N?.pt?.compliance;
  const getJ = () => getDict().jurisdiction || window.VALMONT_I18N?.en?.jurisdiction || {};

  const getActiveRegime = () => {
    const eng = getEngine();
    return eng ? eng.getActiveRegime() : null;
  };

  const convert = (amount, fromCurr, toCurr) => {
    const eng = getEngine();
    if (eng) return eng.convertAmount(amount, fromCurr, toCurr);
    return amount;
  };

  const formatMoney = (amount, currency = displayCurrency) => {
    const eng = getEngine();
    if (eng) return eng.formatMoney(amount, currency, getLang());
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
  };

  const formatShortMoney = (amount, currency = displayCurrency) => {
    const eng = getEngine();
    if (eng) return eng.formatShortMoney(amount, currency);
    return `${currency} ${Math.round(amount)}`;
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return '—';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    const dt = new Date(y, m - 1, d);
    const locale = getEngine() ? getEngine().getUiLocale(getLang()) : 'pt-BR';
    return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(dt);
  };

  const escapeHtml = (str) =>
    getSec()
      ? getSec().escapeHtml(str)
      : String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');

  // DOM References
  const currencySwitchEl = document.getElementById('currency-switch');
  const btnNewCharge = document.getElementById('btn-new-charge');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const btnExportCamt053 = document.getElementById('btn-export-camt053');
  const btnExportDossier = document.getElementById('btn-export-dossier');
  const btnResetDemo = document.getElementById('btn-reset-demo');
  const auditChainBadge = document.getElementById('audit-chain-badge');
  const corridorDestSelect = document.getElementById('corridor-dest-country');
  const corridorAmountInput = document.getElementById('corridor-amount');
  const corridorResultGrid = document.getElementById('corridor-result-grid');
  const quickMethodCards = document.querySelectorAll('[data-quick-method]');

  const kpiBalance = document.getElementById('kpi-balance');
  const kpiReceived = document.getElementById('kpi-received');
  const kpiPending = document.getElementById('kpi-pending');
  const kpiRate = document.getElementById('kpi-rate');
  const cashflowChart = document.getElementById('cashflow-chart');
  const mixBars = document.getElementById('mix-bars');

  const ledgerSearch = document.getElementById('ledger-search');
  const ledgerStatusFilter = document.getElementById('ledger-status-filter');
  const ledgerMethodFilter = document.getElementById('ledger-method-filter');
  const ledgerTbody = document.getElementById('ledger-tbody');
  const auditListEl = document.getElementById('audit-log-list');

  const complianceGrid = document.getElementById('compliance-grid');
  const regionFilterBtns = document.querySelectorAll('[data-region-filter]');

  const chargeModal = document.getElementById('charge-modal');
  const chargeCloseTriggers = document.querySelectorAll('[data-close-charge]');
  const newChargeForm = document.getElementById('new-charge-form');
  const chargeClient = document.getElementById('charge-client');
  const chargeDesc = document.getElementById('charge-desc');
  const chargeTaxId = document.getElementById('charge-taxid');
  const chargeJurisdiction = document.getElementById('charge-jurisdiction');
  const chargeCity = document.getElementById('charge-city');
  const chargeLei = document.getElementById('charge-lei');
  const vopPreviewBadge = document.getElementById('vop-preview-badge');
  const vopPreviewDetail = document.getElementById('vop-preview-detail');
  const chargeAmount = document.getElementById('charge-amount');
  const chargeCurrency = document.getElementById('charge-currency');
  const chargeMethod = document.getElementById('charge-method');
  const chargeDue = document.getElementById('charge-due');
  const chargeFormError = document.getElementById('charge-form-error');
  const previewGross = document.getElementById('preview-gross');
  const previewFee = document.getElementById('preview-fee');
  const previewTax = document.getElementById('preview-tax');
  const previewSettlement = document.getElementById('preview-settlement');
  const previewNet = document.getElementById('preview-net');

  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutCloseTriggers = document.querySelectorAll('[data-close-checkout]');
  const checkoutEyebrow = document.getElementById('checkout-eyebrow');
  const checkoutBody = document.getElementById('checkout-modal-body');
  const toastEl = document.getElementById('treasury-toast');

  if (!ledgerTbody) return;

  /* ==========================================================================
     DYNAMIC JURISDICTION RAILS, FEES, TAXES & AML RULES
     ========================================================================== */
  const getRailRule = (methodKey, regimeOverride) => {
    const regime = regimeOverride || getActiveRegime();
    if (!regime) return { name: methodKey, badge: 'T+1', feePct: 0.005, fixedUSD: 0, settlement: 'T+1' };
    const r = regime.paymentRails;
    const map = {
      pix: r.instant,
      card: r.card,
      boleto: r.bankClearing,
      swift: r.swift,
      recurring: r.recurring,
      escrow: r.escrow
    };
    return map[methodKey] || r.instant;
  };

  const calcFee = (amount, currency, method, jurisdictionCode) => {
    const eng = getEngine();
    const regime = eng ? eng.getRegime(jurisdictionCode || eng.getActiveCountryCode()) : null;
    const rule = getRailRule(method, regime);
    const pctFee = amount * (rule.feePct || 0);
    const fixedInCurr = rule.fixedUSD ? convert(rule.fixedUSD, 'USD', currency) : 0;
    return Math.min(amount, pctFee + fixedInCurr);
  };

  const calcTxTax = (amount, currency, method, jurisdictionCode) => {
    const regime = getActiveRegime();
    if (!regime) return 0;

    const isCrossBorder =
      method === 'swift' ||
      currency !== regime.country.currency ||
      (jurisdictionCode && jurisdictionCode !== regime.code);

    const rate = isCrossBorder ? (regime.taxes.crossBorderTaxPct || 0) : (regime.taxes.domesticTxTaxPct || 0);
    return amount * rate;
  };

  const calcNet = (record) => {
    const fee = calcFee(record.amount, record.currency, record.method, record.jurisdiction);
    const tax = calcTxTax(record.amount, record.currency, record.method, record.jurisdiction);
    return Math.max(0, record.amount - fee - tax);
  };

  const isEddRequired = (record) => {
    const eng = getEngine();
    const regime = eng ? eng.getRegime(record.jurisdiction || eng.getActiveCountryCode()) : null;
    if (!regime) return false;
    const amtInJurisdictionCurr = convert(record.amount, record.currency, regime.country.currency);
    return (
      amtInJurisdictionCurr >= regime.aml.thresholdLocal ||
      regime.sanctions.level !== 'standard' ||
      record.method === 'escrow' ||
      record.method === 'swift'
    );
  };

  /* ==========================================================================
     STORAGE & AUDIT LOG
     ========================================================================== */
  const loadRecords = () => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const sec = getSec();
        const parsed = sec ? sec.safeJsonParse(saved, null) : JSON.parse(saved);
        const clean = sec ? sec.sanitizeStoredRecords(parsed) : (Array.isArray(parsed) && parsed.length ? parsed : null);
        if (clean && clean.length) return clean;
      }
    } catch (_) {
      // Ignore
    }
    return DEFAULT_RECORDS.map((r) => ({ ...r }));
  };

  const loadAudit = () => {
    const std = getStandards();
    const sec = getSec();
    let list = DEFAULT_AUDIT.map((a) => ({ ...a }));
    try {
      const saved = window.localStorage.getItem(AUDIT_KEY);
      if (saved) {
        const parsed = sec ? sec.safeJsonParse(saved, null) : JSON.parse(saved);
        const clean = sec ? sec.sanitizeStoredAudit(parsed) : (Array.isArray(parsed) && parsed.length ? parsed : null);
        if (clean && clean.length) list = clean;
      }
    } catch (_) {
      // Ignore
    }
    return std && typeof std.buildChainedAudit === 'function' ? std.buildChainedAudit(list).entries : list;
  };

  const saveState = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      window.localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLog.slice(0, 30)));
    } catch (_) {
      // Ignore
    }
  };

  const pushAudit = (msg, norm) => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
    const std = getStandards();
    const prevHash = (auditLog[0] && auditLog[0].hash) || 'GENESIS';
    const hash = std && typeof std.computeAuditHash === 'function' ? std.computeAuditHash(prevHash, stamp, msg, norm) : '';
    auditLog.unshift({ time: stamp, msg, norm, prevHash, hash });
    auditLog = auditLog.slice(0, 30);
    saveState();
    renderAuditLog();
  };

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  };

  /* ==========================================================================
     DYNAMIC JURISDICTION UI HYDRATION (CURRENCY SWITCH, METHOD CARDS, SELECTS)
     ========================================================================== */
  const renderCurrencySwitch = () => {
    if (!currencySwitchEl) return;
    const regime = getActiveRegime();
    const localCurr = regime ? regime.country.currency : 'BRL';
    const options = [localCurr, 'USD', 'EUR', 'GBP', 'CHF'].filter((v, i, arr) => arr.indexOf(v) === i);
    if (!options.includes(displayCurrency)) displayCurrency = localCurr;

    currencySwitchEl.innerHTML = options
      .map(
        (curr) => `
        <button type="button" class="currency-switch__btn ${curr === displayCurrency ? 'is-active' : ''}" data-currency="${escapeHtml(curr)}" aria-pressed="${curr === displayCurrency}">
          ${escapeHtml(curr)}
        </button>`
      )
      .join('');
  };

  const hydrateMethodCardsAndSelects = () => {
    const regime = getActiveRegime();
    if (!regime) return;
    const curr = regime.country.currency;
    const keys = ['pix', 'card', 'boleto', 'swift', 'recurring', 'escrow'];

    quickMethodCards.forEach((card) => {
      const key = card.dataset.quickMethod;
      const rule = getRailRule(key, regime);
      const badgeEl = card.querySelector('.method-card__badge');
      const titleEl = card.querySelector('.method-card__title');
      const descEl = card.querySelector('.method-card__desc');
      const feeEl = card.querySelector('.method-card__fee');
      if (badgeEl) badgeEl.textContent = rule.badge;
      if (titleEl) titleEl.textContent = rule.name;
      if (descEl && (key === 'pix' || key === 'boleto')) {
        const bFmt = regime.paymentRails.bankAccountFormat;
        const wk = (regime.macro && regime.macro.bankingWeek) || 'Mon–Fri';
        descEl.textContent = `${rule.settlement} · ${regime.centralBank} · ${bFmt.label} (${wk}).`;
      }
      if (feeEl) {
        if (rule.feePct > 0) {
          feeEl.textContent = `${(rule.feePct * 100).toFixed(2)}%`;
        } else if (rule.fixedUSD > 0) {
          feeEl.textContent = formatMoney(convert(rule.fixedUSD, 'USD', curr), curr);
        } else {
          feeEl.textContent = '0%';
        }
      }
    });

    // Update method filter & charge modal method options
    [ledgerMethodFilter, chargeMethod].forEach((sel) => {
      if (!sel) return;
      keys.forEach((k) => {
        const opt = sel.querySelector(`option[value="${k}"]`);
        if (opt) opt.textContent = getRailRule(k, regime).name;
      });
    });

    // Update Tax ID label, placeholder & one-click example button in New Charge modal
    const taxIdLabel = document.querySelector('label[for="charge-taxid"]');
    if (taxIdLabel) taxIdLabel.textContent = `${regime.taxId.label} *`;
    if (chargeTaxId) chargeTaxId.placeholder = regime.taxId.placeholder;
    const taxExBtn = document.getElementById('btn-fill-taxid-example');
    if (taxExBtn) taxExBtn.textContent = `Ex: ${regime.taxId.example}`;

    // Update tax summary label in Charge modal
    const taxLabelEl = document.querySelector('[data-i18n="compliance.treasuryExtras.summaryTax"]');
    if (taxLabelEl) taxLabelEl.textContent = regime.taxes.txTaxName;
  };

  const populateGlobalSelects = () => {
    const eng = getEngine();
    if (!eng) return;
    const active = eng.getActiveRegime();
    const localCurr = active ? active.country.currency : 'BRL';

    // Populate all 154 ISO 4217 currencies (local + reserve at top)
    if (chargeCurrency) {
      const currencies = window.VALMONT_CURRENCIES || {};
      const priority = [localCurr, 'USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CNY', 'BRL', 'INR', 'AED', 'SAR']
        .filter((c, i, a) => currencies[c] && a.indexOf(c) === i);
      const rest = Object.keys(currencies)
        .filter((c) => !priority.includes(c))
        .sort();
      const all = [...priority, ...rest];
      chargeCurrency.innerHTML = all
        .map((c) => `<option value="${c}">${c} (${currencies[c][0]}) · ${currencies[c][3]}</option>`)
        .join('');
      chargeCurrency.value = localCurr;
    }

    // Populate all 248 jurisdictions in Charge modal & Corridor Router
    const lang = getLang();
    const list = eng.getAllJurisdictions();
    const optionsHtml = list
      .map((j) => {
        const name = eng.getLocalizedCountryName ? eng.getLocalizedCountryName(j, lang) : (lang === 'pt' ? j.namePt : j.nameEn);
        return `<option value="${escapeHtml(j.code)}">${escapeHtml(name)} (${escapeHtml(j.code)} · ${escapeHtml(j.currency)})</option>`;
      })
      .join('');

    if (chargeJurisdiction) {
      chargeJurisdiction.innerHTML = optionsHtml;
      if (active) chargeJurisdiction.value = active.code;
    }

    if (corridorDestSelect) {
      const prevDest = corridorDestSelect.value;
      const fromCode = active ? active.code : 'BR';
      const nexusSet = getStandards()?.NEXUS_COUNTRIES;
      const smartDefault =
        fromCode === 'SG'
          ? 'IN'
          : nexusSet && nexusSet.has(fromCode)
          ? 'SG'
          : fromCode === 'CH'
          ? 'US'
          : 'CH';
      corridorDestSelect.innerHTML = optionsHtml;
      corridorDestSelect.value = prevDest && prevDest !== fromCode ? prevDest : smartDefault;
    }
  };

  /* ==========================================================================
     CROSS-BORDER CORRIDOR ROUTER (BIS PROJECT AGORÁ · NEXUS · SWIFT CBPR+)
     ========================================================================== */
  const renderCorridorRouter = () => {
    const std = getStandards();
    const eng = getEngine();
    if (!std || !eng || !corridorResultGrid) return;
    const fromCode = eng.getActiveCountryCode();
    let toCode = corridorDestSelect?.value || (fromCode === 'CH' ? 'US' : 'CH');
    if (toCode === fromCode && corridorDestSelect) {
      toCode = fromCode === 'CH' ? 'US' : 'CH';
      corridorDestSelect.value = toCode;
    }
    const amount = Math.max(1, parseFloat(corridorAmountInput?.value || '50000') || 50000);
    const res = std.evaluateCorridor(fromCode, toCode, amount);
    if (!res) return;

    const j = getJ();
    const allCards = [res.recommended, ...res.alternatives];
    corridorResultGrid.innerHTML = allCards
      .map((opt, idx) => {
        const bestClass = res.blocked ? 'corridor-card--blocked' : idx === 0 ? 'corridor-card--best' : '';
        const tag = res.blocked ? 'SANCTIONS BLOCK' : idx === 0 ? `OPTIMAL · ${res.corridor}` : 'ALTERNATIVE RAIL';
        const totalCostPct = ((opt.feePct + opt.fxSpreadPct) * 100).toFixed(2);
        const actionBtn =
          !res.blocked && idx === 0
            ? `<button type="button" class="row-btn row-btn--gold corridor-card__btn" data-issue-corridor="${escapeHtml(toCode)}" data-corridor-curr="${escapeHtml(res.fromCurr)}" data-corridor-amt="${amount}" data-corridor-rail="${escapeHtml(opt.name)}">${escapeHtml(j.issueCorridorBtn || 'Issue via Corridor')}</button>`
            : '';
        return `
          <div class="corridor-card ${bestClass}">
            <span class="corridor-card__tag">${escapeHtml(tag)}</span>
            <strong class="corridor-card__name">${escapeHtml(opt.name)}</strong>
            <span class="corridor-card__net">${res.blocked ? '—' : `${formatMoney(amount, res.fromCurr)} → ${formatMoney(opt.netReceive, res.toCurr)}`}</span>
            <span class="corridor-card__meta">${escapeHtml(opt.speed)} · Cost ${totalCostPct}% ${opt.atomic ? '· Atomic PvP' : ''}</span>
            <span class="corridor-card__meta">${escapeHtml(opt.standard)}</span>
            ${actionBtn}
          </div>`;
      })
      .join('');
  };

  /* ==========================================================================
     RENDERING: KPIS, CHARTS, LEDGER, AUDIT TRAIL & COMPLIANCE GRID
     ========================================================================== */
  const renderKpis = () => {
    const settledUSD = records
      .filter((r) => r.status === 'paid')
      .reduce((acc, r) => acc + convert(calcNet(r), r.currency, 'USD'), 0);

    const pendingUSD = records
      .filter((r) => r.status !== 'paid')
      .reduce((acc, r) => acc + convert(calcNet(r), r.currency, 'USD'), 0);

    const reserveUSD = 230000;
    const totalConsolidatedUSD = reserveUSD + settledUSD;
    const totalBilledUSD = settledUSD + pendingUSD;
    const rate = totalBilledUSD > 0 ? Math.round((settledUSD / totalBilledUSD) * 100) : 0;

    if (kpiBalance) kpiBalance.textContent = formatMoney(convert(totalConsolidatedUSD, 'USD', displayCurrency));
    if (kpiReceived) kpiReceived.textContent = formatMoney(convert(settledUSD, 'USD', displayCurrency));
    if (kpiPending) kpiPending.textContent = formatMoney(convert(pendingUSD, 'USD', displayCurrency));
    if (kpiRate) kpiRate.textContent = `${rate}%`;
  };

  const renderCashflowChart = () => {
    if (!cashflowChart) return;
    const currentMonthUSD = records.reduce((acc, r) => acc + convert(calcNet(r), r.currency, 'USD'), 0);
    const seriesUSD = [...HISTORICAL_BASELINE_USD, Math.max(currentMonthUSD, 35000)];
    const series = seriesUSD.map((v) => convert(v, 'USD', displayCurrency));

    const monthLabelsByLang = {
      pt: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez/Atual'],
      en: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec/Now'],
      es: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic/Actual'],
      fr: ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc/Act.'],
      de: ['Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez/Akt.'],
      it: ['Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic/Att.'],
      zh: ['7月', '8月', '9月', '10月', '11月', '12月/当期'],
      ja: ['7月', '8月', '9月', '10月', '11月', '12月/当月'],
      ar: ['يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'الحالي']
    };
    const monthLabels = monthLabelsByLang[getLang()] || monthLabelsByLang.en;

    const W = 640;
    const H = 220;
    const padL = 24;
    const padR = 24;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(...series, 1) * 1.15;

    const coords = series.map((val, i) => ({
      x: padL + (i / (series.length - 1)) * plotW,
      y: padT + plotH - (val / maxVal) * plotH,
      val,
      label: monthLabels[i]
    }));

    const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const gridLines = [0.25, 0.5, 0.75, 1]
      .map((ratio) => {
        const y = (padT + plotH - ratio * plotH).toFixed(1);
        return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4"/>`;
      })
      .join('');

    const pointsMarkup = coords
      .map(
        (p, idx) => `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${idx === coords.length - 1 ? 5 : 3.5}" fill="#05070B" stroke="#DFC48E" stroke-width="1.8"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" fill="${idx === coords.length - 1 ? '#DFC48E' : '#B4BCC9'}" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${escapeHtml(formatShortMoney(p.val, displayCurrency))}</text>
          <text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#7F899B" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${escapeHtml(p.label)}</text>
        </g>`
      )
      .join('');

    cashflowChart.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cash flow">
        <defs>
          <linearGradient id="valmontAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C5A467" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#C5A467" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaPath}" fill="url(#valmontAreaGrad)"/>
        <path d="${linePath}" fill="none" stroke="#C5A467" stroke-width="2"/>
        ${pointsMarkup}
      </svg>
    `;
  };

  const renderMixBars = () => {
    if (!mixBars) return;
    const regime = getActiveRegime();
    const keys = ['pix', 'card', 'boleto', 'swift', 'recurring', 'escrow'];
    const totalsUSD = {};
    let grandUSD = 0;

    records.forEach((r) => {
      const val = convert(r.amount, r.currency, 'USD');
      totalsUSD[r.method] = (totalsUSD[r.method] || 0) + val;
      grandUSD += val;
    });

    const sorted = keys
      .map((key) => ({
        key,
        name: getRailRule(key, regime).name,
        usd: totalsUSD[key] || 0,
        pct: grandUSD > 0 ? Math.round(((totalsUSD[key] || 0) / grandUSD) * 100) : 0
      }))
      .sort((a, b) => b.usd - a.usd);

    mixBars.innerHTML = sorted
      .map(
        (item) => `
        <div class="mix-row">
          <div class="mix-row__meta">
            <span>${escapeHtml(item.name)}</span>
            <strong>${item.pct}% · ${formatMoney(convert(item.usd, 'USD', displayCurrency))}</strong>
          </div>
          <div class="mix-row__track">
            <div class="mix-row__fill" style="width: ${item.pct}%"></div>
          </div>
        </div>`
      )
      .join('');
  };

  const getFilteredRecords = () => {
    const query = (ledgerSearch?.value || '').trim().toLowerCase();
    const statusVal = ledgerStatusFilter?.value || 'all';
    const methodVal = ledgerMethodFilter?.value || 'all';

    return records.filter((r) => {
      const matchStatus = statusVal === 'all' || r.status === statusVal;
      const matchMethod = methodVal === 'all' || r.method === methodVal;
      const matchQuery =
        !query ||
        r.client.toLowerCase().includes(query) ||
        r.desc.toLowerCase().includes(query) ||
        r.id.toLowerCase().includes(query) ||
        (r.taxId || '').toLowerCase().includes(query) ||
        (r.jurisdiction || '').toLowerCase().includes(query) ||
        (r.isoId || '').toLowerCase().includes(query);
      return matchStatus && matchMethod && matchQuery;
    });
  };

  const renderLedger = () => {
    const p = getP();
    const c = getC();
    const eng = getEngine();
    const filtered = getFilteredRecords();
    const countBadge = document.getElementById('ledger-count-badge');
    if (countBadge) {
      countBadge.textContent = `${filtered.length}/${records.length}`;
    }

    if (!filtered.length) {
      ledgerTbody.innerHTML = `<tr><td colspan="7" class="ledger-empty">${escapeHtml(p.dashboard.ledger.empty)}</td></tr>`;
      return;
    }

    const L = p.dashboard.ledger;
    ledgerTbody.innerHTML = filtered
      .map((r) => {
        const recRegime = eng ? eng.getRegime(r.jurisdiction) : getActiveRegime();
        const methodName = getRailRule(r.method, recRegime).name;
        const statusLabel = p.dashboard.status[r.status] || r.status;
        const netOrig = calcNet(r);
        const displayNet = convert(netOrig, r.currency, displayCurrency);
        const showOrigNote = r.currency !== displayCurrency;
        const edd = isEddRequired(r);
        const amlLabel = edd ? `${recRegime ? recRegime.fiu : 'EDD'} · EDD` : c.treasuryExtras.amlLow;

        return `
          <tr>
            <td data-label="${escapeHtml(L.colRef)}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(r.client)}</span>
                <span class="ledger-client__ref">${escapeHtml(r.id)} · ${escapeHtml(r.taxId || 'KYC')} · ${escapeHtml(r.jurisdiction || 'BR')}</span>
              </div>
            </td>
            <td data-label="${escapeHtml(L.colMethod)}"><span class="method-pill">${escapeHtml(methodName)}</span></td>
            <td data-label="${escapeHtml(c.treasuryExtras.colCompliance)}">
              <div class="compliance-cell">
                <span class="aml-tag ${edd ? 'aml-tag--edd' : ''}">${escapeHtml(amlLabel)}</span>
                <span class="iso-code">${escapeHtml(r.isoId || r.id)}</span>
              </div>
            </td>
            <td data-label="${escapeHtml(L.colDue)}">${escapeHtml(formatDate(r.dueDate))}</td>
            <td class="is-num" data-label="${escapeHtml(L.colAmount)}">
              <div class="ledger-amount">
                <strong>${formatMoney(displayNet, displayCurrency)}</strong>
                ${showOrigNote ? `<span>${formatMoney(netOrig, r.currency)}</span>` : ''}
              </div>
            </td>
            <td data-label="${escapeHtml(L.colStatus)}"><span class="status-badge status-badge--${r.status}">${escapeHtml(statusLabel)}</span></td>
            <td class="is-actions" data-label="${escapeHtml(L.colActions)}">
              <div class="row-actions">
                <button type="button" class="row-btn row-btn--gold" data-open-checkout="${escapeHtml(r.id)}">
                  ${escapeHtml(r.status === 'paid' ? L.actionReceipt : L.actionPay)}
                </button>
                <button type="button" class="row-btn row-btn--danger" data-delete-id="${escapeHtml(r.id)}" aria-label="${escapeHtml(L.actionDelete)}">×</button>
              </div>
            </td>
          </tr>`;
      })
      .join('');
  };

  const renderAuditLog = () => {
    if (!auditListEl) return;
    const c = getC();
    const std = getStandards();
    const chain = std && typeof std.verifyAuditChain === 'function' ? std.verifyAuditChain(auditLog) : null;
    if (auditChainBadge && chain) {
      auditChainBadge.textContent = `${chain.valid ? 'DORA HASH CHAIN OK' : 'CHAIN ALERT'} · ${chain.count} · #${chain.headHash.slice(0, 8)}`;
    }
    if (!auditLog.length) {
      auditListEl.innerHTML = `<li class="audit-item"><span class="audit-item__time">—</span><span class="audit-item__msg">${escapeHtml(c.treasuryExtras.auditEmpty)}</span><span class="audit-item__norm">DORA</span></li>`;
      return;
    }
    auditListEl.innerHTML = auditLog
      .slice(0, 8)
      .map(
        (entry) => `
        <li class="audit-item">
          <span class="audit-item__time">${escapeHtml(entry.time)}${entry.hash ? ` <span class="audit-hash">#${escapeHtml(entry.hash.slice(0, 8))}</span>` : ''}</span>
          <span class="audit-item__msg">${escapeHtml(entry.msg)}</span>
          <span class="audit-item__norm">${escapeHtml(entry.norm)}</span>
        </li>`
      )
      .join('');
  };

  const renderComplianceGrid = () => {
    if (!complianceGrid) return;
    const c = getC();
    if (!c || !Array.isArray(c.cards)) return;

    complianceGrid.innerHTML = c.cards
      .map((card) => {
        const hidden = activeRegionFilter !== 'all' && card.region !== activeRegionFilter;
        return `
          <article class="compliance-card ${hidden ? 'is-hidden' : ''}" data-region="${escapeHtml(card.region)}">
            <span class="compliance-card__code">${escapeHtml(card.code)}</span>
            <h3 class="compliance-card__title">${escapeHtml(card.title)}</h3>
            <p class="compliance-card__laws">${escapeHtml(card.laws)}</p>
            <p class="compliance-card__desc">${escapeHtml(card.desc)}</p>
          </article>`;
      })
      .join('');
  };

  const renderAll = () => {
    renderCurrencySwitch();
    hydrateMethodCardsAndSelects();
    renderKpis();
    renderCashflowChart();
    renderMixBars();
    renderCorridorRouter();
    renderLedger();
    renderAuditLog();
    renderComplianceGrid();
    updateFeePreview();
    if (checkoutModal?.classList.contains('is-open') && activeCheckoutId) {
      openCheckoutModal(activeCheckoutId, false);
    }
  };

  /* ==========================================================================
     MODALS: NEW CHARGE & JURISDICTION-ADAPTIVE CHECKOUT
     ========================================================================== */
  const lockBodyIfNeeded = () => {
    const anyOpen =
      chargeModal?.classList.contains('is-open') ||
      checkoutModal?.classList.contains('is-open') ||
      document.getElementById('country-modal')?.classList.contains('is-open') ||
      document.getElementById('compare-modal')?.classList.contains('is-open') ||
      document.getElementById('executive-modal')?.classList.contains('is-open') ||
      document.getElementById('mobile-drawer')?.classList.contains('is-open');
    document.body.classList.toggle('is-locked', Boolean(anyOpen));
  };

  const setDefaultDueDate = () => {
    if (!chargeDue) return;
    const eng = getEngine();
    if (eng && typeof eng.nextBusinessDateISO === 'function') {
      chargeDue.value = eng.nextBusinessDateISO(5);
      return;
    }
    const dt = new Date();
    dt.setDate(dt.getDate() + 5);
    chargeDue.value = dt.toISOString().slice(0, 10);
  };

  const updateFeePreview = () => {
    const amount = parseFloat(chargeAmount?.value || '0') || 0;
    const eng = getEngine();
    const active = getActiveRegime();
    const currency = chargeCurrency?.value || (active && active.country.currency) || 'USD';
    const method = chargeMethod?.value || 'pix';
    const jurisdiction = chargeJurisdiction?.value || (active && active.code) || 'BR';
    const targetRegime = eng ? eng.getRegime(jurisdiction) : active;

    const fee = amount > 0 ? calcFee(amount, currency, method, jurisdiction) : 0;
    const tax = amount > 0 ? calcTxTax(amount, currency, method, jurisdiction) : 0;
    const net = Math.max(0, amount - fee - tax);
    const rule = getRailRule(method, targetRegime);

    if (previewGross) previewGross.textContent = formatMoney(amount, currency);
    if (previewFee) previewFee.textContent = formatMoney(fee, currency);
    if (previewTax) previewTax.textContent = formatMoney(tax, currency);
    if (previewSettlement) previewSettlement.textContent = rule.settlement;
    if (previewNet) previewNet.textContent = formatMoney(net, currency);

    // Sync Tax ID hint, Structured Address City & live VoP/vLEI check
    if (targetRegime) {
      const taxIdLabel = document.querySelector('label[for="charge-taxid"]');
      if (taxIdLabel) taxIdLabel.textContent = `${targetRegime.taxId.label} *`;
      if (chargeTaxId) chargeTaxId.placeholder = targetRegime.taxId.placeholder;
      const taxExBtn = document.getElementById('btn-fill-taxid-example');
      if (taxExBtn) taxExBtn.textContent = `Ex: ${targetRegime.taxId.example}`;
      if (chargeCity && !chargeCity.value && targetRegime.country.capitals && targetRegime.country.capitals[0]) {
        chargeCity.placeholder = targetRegime.country.capitals[0];
      }
    }

    const std = getStandards();
    if (std && vopPreviewBadge && vopPreviewDetail) {
      const vop = std.verifyPayee(chargeClient?.value || '', chargeTaxId?.value || '', jurisdiction, chargeLei?.value || '');
      vopPreviewBadge.textContent = vop.label;
      vopPreviewBadge.style.color = vop.color;
      vopPreviewDetail.textContent = vop.detail;
    }
  };

  const openChargeModal = (preselectedMethod) => {
    if (!chargeModal) return;
    populateGlobalSelects();
    hydrateMethodCardsAndSelects();
    const active = getActiveRegime();
    if (chargeCurrency && active) chargeCurrency.value = active.country.currency;
    if (chargeJurisdiction && active) chargeJurisdiction.value = active.code;
    if (preselectedMethod && chargeMethod) chargeMethod.value = preselectedMethod;
    if (!chargeDue?.value) setDefaultDueDate();
    if (chargeFormError) chargeFormError.textContent = '';
    updateFeePreview();
    chargeModal.classList.add('is-open');
    chargeModal.setAttribute('aria-hidden', 'false');
    lockBodyIfNeeded();
    setTimeout(() => chargeClient?.focus(), 60);
  };

  const closeChargeModal = () => {
    if (!chargeModal) return;
    if (chargeModal.contains(document.activeElement)) document.activeElement.blur();
    chargeModal.classList.remove('is-open');
    chargeModal.setAttribute('aria-hidden', 'true');
    lockBodyIfNeeded();
  };

  const generateQrSvg = (seedStr) => {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    const finderDark = (r, c) => {
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      return lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
    };
    const rects = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const dark = isFinder(r, c)
          ? finderDark(r, c)
          : (Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 28) % 2 === 0;
        if (dark) rects.push(`<rect x="${c + 1}" y="${r + 1}" width="1" height="1" fill="#05070B"/>`);
      }
    }
    return `<svg viewBox="0 0 ${size + 2} ${size + 2}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Payment QR Code"><rect width="${size + 2}" height="${size + 2}" fill="#FFFFFF"/>${rects.join('')}</svg>`;
  };

  const generateBarcodeSvg = (code) => {
    let x = 8;
    const bars = [];
    for (let i = 0; i < code.length; i++) {
      const digit = code.charCodeAt(i) % 4;
      const w = digit === 0 ? 1.5 : digit === 1 ? 3 : digit === 2 ? 2 : 4;
      bars.push(`<rect x="${x}" y="4" width="${w}" height="50" fill="#05070B"/>`);
      x += w + (i % 2 === 0 ? 2 : 3.5);
    }
    return `<svg viewBox="0 0 ${Math.max(x + 8, 320)} 58" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Clearing Barcode">${bars.join('')}</svg>`;
  };

  const buildPaymentRailHtml = (r, p, regime) => {
    const c = p.checkoutModal;
    const cleanRef = r.id.replace(/[^A-Z0-9]/g, '');
    const rail = getRailRule(r.method, regime);
    const bankFmt = regime.paymentRails.bankAccountFormat;

    const eng = getEngine();
    const currDec = eng ? eng.getCurrencyMeta(r.currency).decimals : 2;
    const amtStr = r.amount.toFixed(currDec);

    if (r.method === 'pix') {
      const payload =
        regime.code === 'BR'
          ? `00020126580014BR.GOV.BCB.PIX0136valmont-treasury-${cleanRef.toLowerCase()}52040000530398654${String(amtStr).length.toString().padStart(2, '0')}${amtStr}5802BR5915VALMONT PRIVATE6009SAO PAULO62070503***6304E9A2`
          : `${rail.railCode}|${regime.code}|${r.currency}|${amtStr}|${bankFmt.f1Val}|REF:${r.isoId || r.id}`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(rail.name)} (${escapeHtml(rail.settlement)})</h4>
          <p class="checkout-rail__note">${escapeHtml(bankFmt.label)} · ${escapeHtml(regime.centralBank)}</p>
          <div class="pix-layout">
            <div class="qr-frame">${generateQrSvg(payload)}</div>
            <div>
              <div class="swift-grid" style="margin-bottom:0.75rem;">
                <div class="swift-cell"><span>${escapeHtml(bankFmt.f1Label)}</span><strong>${escapeHtml(bankFmt.f1Val)}</strong></div>
                <div class="swift-cell"><span>${escapeHtml(bankFmt.f2Label)}</span><strong>${escapeHtml(bankFmt.f2Val)}</strong></div>
              </div>
              <div class="payload-box" id="copy-target">${escapeHtml(payload)}</div>
              <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
            </div>
          </div>
        </div>`;
    }

    if (r.method === 'boleto') {
      const digits =
        regime.code === 'BR'
          ? `34191.79001 01043.510047 91020.150008 4 9942${String(Math.round(r.amount * 100)).padStart(10, '0')}`
          : `${rail.railCode} · ${bankFmt.f1Val} · ${bankFmt.f2Val} · REF ${r.isoId || r.id}`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(rail.name)} (${escapeHtml(rail.settlement)})</h4>
          <p class="checkout-rail__note">${escapeHtml(bankFmt.label)} · ${escapeHtml(regime.centralBank)}</p>
          ${regime.code === 'BR' ? `<div class="barcode-frame">${generateBarcodeSvg(digits)}</div>` : ''}
          <div class="swift-grid" style="margin-bottom:0.75rem;">
            <div class="swift-cell"><span>${escapeHtml(bankFmt.f1Label)}</span><strong>${escapeHtml(bankFmt.f1Val)}</strong></div>
            <div class="swift-cell"><span>${escapeHtml(bankFmt.f2Label)}</span><strong>${escapeHtml(bankFmt.f2Val)}</strong></div>
          </div>
          <div class="payload-box" id="copy-target">${escapeHtml(digits)}</div>
          <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
        </div>`;
    }

    if (r.method === 'card') {
      const maxInst = rail.maxInstallments || 1;
      const link = `https://pay.valmontcapital.com/${regime.code.toLowerCase()}/${cleanRef.toLowerCase()}?currency=${r.currency}&sca=${rail.requires3ds2 ? '3ds2' : 'std'}`;
      const instText =
        maxInst > 1
          ? `1x ${formatMoney(r.amount, r.currency)} · 3x ${formatMoney(r.amount / 3, r.currency)} · ${maxInst}x ${formatMoney(r.amount / maxInst, r.currency)}`
          : `1x ${formatMoney(r.amount, r.currency)} (${rail.requires3ds2 ? '3DS2 SCA' : 'PCI-DSS v4.0'})`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(rail.name)}</h4>
          <p class="checkout-rail__note">${escapeHtml(c.cardNote)}</p>
          <div class="payload-box" id="copy-target">${escapeHtml(link)}</div>
          <p class="checkout-rail__note" style="margin-bottom:1rem;"><strong>${escapeHtml(c.cardInstallments)}:</strong> ${escapeHtml(instText)}</p>
          <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
        </div>`;
    }

    if (r.method === 'swift') {
      const swiftCopy = `Beneficiary: Valmont Private Partners (${regime.country.nameEn}) | ${bankFmt.f1Label}: ${bankFmt.f1Val} | ${bankFmt.f2Label}: ${bankFmt.f2Val} | ISO20022 E2E: ${r.isoId} | Amount: ${r.currency} ${amtStr}`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(rail.name)} · ${escapeHtml(regime.country.nameEn)}</h4>
          <p class="checkout-rail__note">${escapeHtml(c.swiftNote)}</p>
          <div class="swift-grid">
            <div class="swift-cell"><span>${escapeHtml(bankFmt.f1Label)}</span><strong>${escapeHtml(bankFmt.f1Val)}</strong></div>
            <div class="swift-cell"><span>${escapeHtml(bankFmt.f2Label)}</span><strong>${escapeHtml(bankFmt.f2Val)}</strong></div>
            <div class="swift-cell"><span>Jurisdiction / Regulator</span><strong>${escapeHtml(regime.country.code)} · ${escapeHtml(regime.centralBank)}</strong></div>
            <div class="swift-cell"><span>ISO 20022 EndToEndId</span><strong>${escapeHtml(r.isoId || r.id)}</strong></div>
          </div>
          <div class="payload-box" id="copy-target" style="display:none">${escapeHtml(swiftCopy)}</div>
          <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
        </div>`;
    }

    const isEscrow = r.method === 'escrow';
    const mandateCode = `${isEscrow ? 'ESCROW-TRUST' : 'MANDATE-AUTO'}-${regime.code}-${cleanRef} · ${r.isoId || r.id}`;
    return `
      <div class="checkout-rail">
        <h4 class="checkout-rail__title">${escapeHtml(rail.name)} (${escapeHtml(regime.country.code)})</h4>
        <p class="checkout-rail__note">${escapeHtml(isEscrow ? c.escrowNote : c.recurringNote)}</p>
        <div class="payload-box" id="copy-target">${escapeHtml(mandateCode)}</div>
        <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
      </div>`;
  };

  const openCheckoutModal = (id, shouldFocus = true) => {
    const r = records.find((item) => item.id === id);
    if (!r || !checkoutModal || !checkoutBody || !checkoutEyebrow) return;
    const p = getP();
    const cm = p.checkoutModal;
    const comp = getC().treasuryExtras;
    const eng = getEngine();
    const regime = eng ? eng.getRegime(r.jurisdiction) : getActiveRegime();
    activeCheckoutId = id;

    const fee = calcFee(r.amount, r.currency, r.method, r.jurisdiction);
    const tax = calcTxTax(r.amount, r.currency, r.method, r.jurisdiction);
    const net = calcNet(r);
    const methodName = getRailRule(r.method, regime).name;
    const edd = isEddRequired(r);

    const std = getStandards();
    const vopResult = std ? std.verifyPayee(r.client, r.taxId, r.jurisdiction, r.lei || '') : null;
    const leiVerified = Boolean(std && r.lei && std.validateLei(r.lei));

    checkoutEyebrow.textContent = r.status === 'paid' ? cm.eyebrowPaid : cm.eyebrowOpen;
    checkoutBody.innerHTML = `
      <h3 class="modal__title" id="checkout-modal-title">${escapeHtml(r.client)}</h3>
      <p class="modal__prose" style="margin-top:-0.4rem;">${escapeHtml(r.desc)} · <strong>${escapeHtml(r.taxId || 'KYC')}</strong> (${escapeHtml(regime.country.code)}${r.city ? ` · ${escapeHtml(r.city)}` : ''})${leiVerified ? ` · <span style="color:#9DD6B2;">vLEI ${escapeHtml(r.lei)}</span>` : ''}</p>
      ${vopResult ? `<div class="vop-bar" style="margin-bottom:1rem;"><strong style="color:${vopResult.color}">${escapeHtml(vopResult.label)}</strong><span>${escapeHtml(vopResult.detail)}</span></div>` : ''}

      ${
        r.status === 'paid'
          ? `<div class="checkout-paid-banner">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12.5L9.8 17.2L19.5 7.5"/></svg>
              <span>${escapeHtml(cm.paidBanner)}</span>
            </div>`
          : ''
      }

      <div class="checkout-summary">
        <div class="checkout-summary__cell"><span>${escapeHtml(comp.isoLabel)}</span><strong>${escapeHtml(r.isoId || r.id)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(comp.amlLabel)} (${escapeHtml(regime.fiu)})</span><strong style="color:${edd ? 'var(--gold-light)' : '#9DD6B2'}">${escapeHtml(edd ? `${regime.fiu} · EDD` : comp.amlLow)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.methodLabel)}</span><strong>${escapeHtml(methodName)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.grossLabel)}</span><strong>${formatMoney(r.amount, r.currency)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.feeLabel)} + ${escapeHtml(regime.taxes.txTaxName)}</span><strong>${formatMoney(fee + tax, r.currency)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.netLabel)}</span><strong style="color:var(--gold-light)">${formatMoney(net, r.currency)}</strong></div>
      </div>

      ${buildPaymentRailHtml(r, p, regime)}

      ${
        r.status !== 'paid'
          ? `<div class="sca-box">
              <span class="sca-box__title">${escapeHtml(regime.aml.scaProtocol)}</span>
              <label class="consent-label">
                <input type="checkbox" id="sca-confirm-check" class="consent-checkbox">
                <span>${escapeHtml(comp.scaCheck)}</span>
              </label>
              <span class="form-error" id="sca-error" role="alert"></span>
            </div>`
          : ''
      }

      <div class="checkout-actions">
        <button type="button" class="btn btn--outline-light btn--compact" data-print-receipt="${escapeHtml(r.id)}">${escapeHtml(cm.printBtn)}</button>
        <button type="button" class="btn btn--outline-light btn--compact" data-export-pain001="${escapeHtml(r.id)}">ISO 20022 pain.001 XML</button>
        ${
          r.status !== 'paid'
            ? `<button type="button" class="btn btn--primary btn--compact" data-confirm-settle="${escapeHtml(r.id)}">${escapeHtml(cm.simulateBtn)}</button>`
            : ''
        }
      </div>
    `;

    checkoutModal.classList.add('is-open');
    checkoutModal.setAttribute('aria-hidden', 'false');
    lockBodyIfNeeded();

    if (shouldFocus) {
      const closeBtn = checkoutModal.querySelector('[data-close-checkout].icon-close');
      setTimeout(() => closeBtn?.focus(), 60);
    }
  };

  const closeCheckoutModal = () => {
    if (!checkoutModal) return;
    if (checkoutModal.contains(document.activeElement)) document.activeElement.blur();
    checkoutModal.classList.remove('is-open');
    checkoutModal.setAttribute('aria-hidden', 'true');
    activeCheckoutId = null;
    lockBodyIfNeeded();
  };

  const printReceipt = (id) => {
    const r = records.find((item) => item.id === id);
    if (!r) return;
    const p = getP();
    const cm = p.checkoutModal;
    const comp = getC().treasuryExtras;
    const eng = getEngine();
    const regime = eng ? eng.getRegime(r.jurisdiction) : getActiveRegime();
    const fee = calcFee(r.amount, r.currency, r.method, r.jurisdiction);
    const tax = calcTxTax(r.amount, r.currency, r.method, r.jurisdiction);
    const net = calcNet(r);
    const methodName = getRailRule(r.method, regime).name;
    const statusLabel = p.dashboard.status[r.status] || r.status;
    const endonym = (regime.country.endonyms && regime.country.endonyms[0]) || regime.country.nameEn;

    const dirSafe = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    const receiptHtml = `<!DOCTYPE html><html dir="${dirSafe}"><head><meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';"><title>Valmont Private · ${escapeHtml(r.id)}</title>
      <style>
        body{font-family:Georgia,serif;color:#0D1320;padding:44px;max-width:680px;margin:auto;line-height:1.6}
        .head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #C5A467;padding-bottom:18px;margin-bottom:24px}
        .brand{letter-spacing:0.22em;font-size:20px;font-weight:600}
        .sub{font-family:sans-serif;font-size:11px;letter-spacing:0.16em;color:#96773E;text-transform:uppercase}
        table{width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;margin:22px 0}
        td{padding:9px 0;border-bottom:1px solid #E5E2DC}
        td:last-child{text-align:right;font-weight:600}
        .foot{margin-top:28px;font-family:sans-serif;font-size:11px;color:#525B6B}
      </style></head><body>
      <div class="head"><div><div class="brand">VALMONT PRIVATE</div><div class="sub">${escapeHtml(regime.country.nameEn)} / ${escapeHtml(endonym)} (${escapeHtml(regime.country.code)})</div></div><div class="sub">${escapeHtml(statusLabel)}</div></div>
      <h2 style="margin:0 0 6px">${escapeHtml(r.client)}</h2>
      <p style="margin:0;color:#525B6B;font-family:sans-serif;font-size:13px">${escapeHtml(r.desc)} · ${escapeHtml(regime.taxId.label)}: ${escapeHtml(r.taxId || 'N/A')}</p>
      <table>
        <tr><td>${escapeHtml(cm.refLabel)}</td><td>${escapeHtml(r.id)}</td></tr>
        <tr><td>${escapeHtml(comp.isoLabel)}</td><td>${escapeHtml(r.isoId || r.id)}</td></tr>
        <tr><td>${escapeHtml(cm.methodLabel)}</td><td>${escapeHtml(methodName)}</td></tr>
        <tr><td>${escapeHtml(regime.paymentRails.bankAccountFormat.f1Label)}</td><td>${escapeHtml(regime.paymentRails.bankAccountFormat.f1Val)}</td></tr>
        <tr><td>${escapeHtml(cm.dueLabel)}</td><td>${escapeHtml(formatDate(r.dueDate))}</td></tr>
        <tr><td>${escapeHtml(cm.grossLabel)}</td><td>${escapeHtml(formatMoney(r.amount, r.currency))}</td></tr>
        <tr><td>${escapeHtml(cm.feeLabel)}</td><td>${escapeHtml(formatMoney(fee, r.currency))}</td></tr>
        <tr><td>${escapeHtml(regime.taxes.txTaxName)}</td><td>${escapeHtml(formatMoney(tax, r.currency))}</td></tr>
        <tr><td><strong>${escapeHtml(cm.netLabel)}</strong></td><td><strong>${escapeHtml(formatMoney(net, r.currency))}</strong></td></tr>
      </table>
      <p class="foot"><strong>Regulatory Framework:</strong> ${escapeHtml(regime.centralBank)} · ${escapeHtml(regime.securitiesRegulator)} · ${escapeHtml(regime.fiu)} · ${escapeHtml(regime.privacyLaw.name)} · ${escapeHtml(regime.taxReporting)} · ISO 20022</p>
      </body></html>`;

    const win = window.open('', '_blank', 'width=760,height=720');
    if (!win) return;
    try {
      win.opener = null;
    } catch (_) {
      // Ignore read-only opener environments
    }
    if (typeof DOMParser !== 'undefined') {
      const parsedDoc = new DOMParser().parseFromString(receiptHtml, 'text/html');
      const imported = win.document.importNode(parsedDoc.documentElement, true);
      win.document.replaceChild(imported, win.document.documentElement);
    } else if (win.document && win.document.body) {
      win.document.body.textContent = `${r.id} · ${r.client} · ${formatMoney(net, r.currency)}`;
    }
    setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch (_) {
        // Ignore print errors in headless environments
      }
    }, 180);
  };

  const exportCsv = () => {
    const p = getP();
    const eng = getEngine();
    const active = getActiveRegime();
    const filtered = getFilteredRecords();
    const header = [
      'Reference',
      'ISO20022_EndToEndId',
      'Client',
      'TaxID_KYC',
      'Jurisdiction_ISO',
      'Jurisdiction_Endonym',
      'Regulator_FIU',
      'AML_Screening',
      'Description',
      'PaymentRail',
      'Currency',
      'Gross',
      'Fee',
      'Tax_Local_FX',
      'Net',
      'DueDate',
      'Status'
    ];
    const rows = filtered.map((r) => {
      const reg = eng ? eng.getRegime(r.jurisdiction) : active;
      const fee = calcFee(r.amount, r.currency, r.method, r.jurisdiction);
      const tax = calcTxTax(r.amount, r.currency, r.method, r.jurisdiction);
      const net = calcNet(r);
      return [
        r.id,
        r.isoId || r.id,
        r.client,
        r.taxId || '',
        r.jurisdiction || 'BR',
        (reg && reg.country.endonyms && reg.country.endonyms[0]) || '',
        reg ? `${reg.centralBank} / ${reg.fiu}` : '',
        isEddRequired(r) ? 'EDD_REVIEW' : 'STANDARD_KYC',
        r.desc,
        getRailRule(r.method, reg).name,
        r.currency,
        r.amount.toFixed(2),
        fee.toFixed(2),
        tax.toFixed(2),
        net.toFixed(2),
        r.dueDate,
        r.status
      ]
        .map((cell) => (getSec() ? getSec().sanitizeCsvCell(cell) : `"${String(cell).replace(/"/g, '""')}"`))
        .join(',');
    });
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `valmont-treasury-${active ? active.code.toLowerCase() : 'global'}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushAudit(`Exported regulatory CSV (${filtered.length} entries · ${active ? active.code : 'GLOBAL'})`, active ? `${active.fiu} · CRS` : 'CRS · ISO 20022');
    showToast(p.toast.exported);
  };

  const settleRecord = (id) => {
    const target = records.find((r) => r.id === id);
    if (!target) return;
    const eng = getEngine();
    const reg = eng ? eng.getRegime(target.jurisdiction) : getActiveRegime();
    target.status = 'paid';
    saveState();
    pushAudit(
      `${target.id} · ${target.client} (${target.jurisdiction}) · Settled via ${reg ? reg.aml.scaProtocol : 'SCA'}`,
      reg ? `${reg.fiu} · ISO 20022` : 'SCA · DORA'
    );
    renderAll();
    showToast(getP().toast.settled);
  };

  /* ==========================================================================
     EVENT LISTENERS
     ========================================================================== */
  currencySwitchEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('.currency-switch__btn[data-currency]');
    if (!btn) return;
    displayCurrency = btn.dataset.currency || displayCurrency;
    renderAll();
  });

  regionFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeRegionFilter = btn.dataset.regionFilter || 'all';
      regionFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderComplianceGrid();
    });
  });

  quickMethodCards.forEach((card) => {
    card.addEventListener('click', () => openChargeModal(card.dataset.quickMethod));
  });

  const downloadXmlFile = (xmlContent, filename) => {
    const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const exportCamt053 = () => {
    const std = getStandards();
    if (!std) return;
    const active = getActiveRegime();
    const filtered = getFilteredRecords();
    const xml = std.generateCamt053Xml(filtered, displayCurrency, active);
    const fname = `valmont-camt053-${active ? active.code.toLowerCase() : 'global'}-${new Date().toISOString().slice(0, 10)}.xml`;
    downloadXmlFile(xml, fname);
    pushAudit(`Exported ISO 20022 camt.053.001.08 XML (${filtered.length} entries · ${displayCurrency})`, 'ISO 20022 · CBPR+');
    showToast('ISO 20022 camt.053 XML exported.');
  };

  const exportPain001 = (id) => {
    const std = getStandards();
    const r = records.find((item) => item.id === id);
    if (!std || !r) return;
    const xml = std.generatePain001Xml(r);
    downloadXmlFile(xml, `valmont-pain001-${r.id}.xml`);
    pushAudit(`Exported ISO 20022 pain.001.001.09 XML (${r.id})`, 'ISO 20022 · vLEI');
    showToast('ISO 20022 pain.001 XML exported.');
  };

  const exportExecutiveDossier = async () => {
    const std = getStandards();
    const sec = getSec();
    const active = getActiveRegime();
    const chain = std && typeof std.verifyAuditChain === 'function' ? std.verifyAuditChain(auditLog) : { valid: true, headHash: 'GENESIS', count: auditLog.length };
    const bodyData = {
      schema: 'valmont.executive.dossier.v1',
      generatedAt: new Date().toISOString(),
      jurisdiction: active ? {
        code: active.code,
        name: active.country.nameEn,
        currency: active.country.currency,
        centralBank: active.centralBank,
        securitiesRegulator: active.securitiesRegulator,
        fiu: active.fiu,
        privacyLaw: active.privacyLaw.name,
        taxReporting: active.taxReporting,
        sanctions: active.sanctions.label,
        t1Status: std ? std.getSettlementTransition(active.code).badge : active.equities.settlementCycle,
        carfStatus: std ? std.getCarfStatus(active.code).code : 'CRS'
      } : null,
      displayCurrency,
      doraAuditChain: chain,
      ledgerCount: records.length,
      ledger: records,
      auditTrail: auditLog.slice(0, 20)
    };
    const canonicalStr = JSON.stringify(bodyData);
    const sha256Digest = sec && typeof sec.computeSha256Hex === 'function' ? await sec.computeSha256Hex(canonicalStr) : '';
    const payload = {
      ...bodyData,
      integrity: {
        algorithm: sha256Digest ? 'SHA-256 (WebCrypto)' : 'DORA-FNV-CHAIN',
        sha256Digest: sha256Digest || chain.headHash,
        doraChainHead: chain.headHash,
        chainValid: chain.valid
      }
    };
    const json = JSON.stringify(payload, null, 2);
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `valmont-dossier-${active ? active.code.toLowerCase() : 'global'}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    pushAudit(`Exported DORA Executive Compliance Dossier JSON (${records.length} ops · #${chain.headHash.slice(0, 8)})`, 'DORA · SHA-256');
    showToast(getJ().toastDossierExported || 'Executive Compliance Dossier JSON exported.');
  };

  btnNewCharge?.addEventListener('click', () => openChargeModal());
  btnExportCsv?.addEventListener('click', exportCsv);
  btnExportCamt053?.addEventListener('click', exportCamt053);
  btnExportDossier?.addEventListener('click', exportExecutiveDossier);
  corridorDestSelect?.addEventListener('change', renderCorridorRouter);
  corridorAmountInput?.addEventListener('input', renderCorridorRouter);
  corridorResultGrid?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-issue-corridor]');
    if (!btn) return;
    const dest = btn.dataset.issueCorridor;
    const amt = btn.dataset.corridorAmt || '50000';
    const curr = btn.dataset.corridorCurr || displayCurrency;
    const rail = btn.dataset.corridorRail || 'Cross-Border Transfer';
    openChargeModal('swift');
    if (chargeJurisdiction && dest) chargeJurisdiction.value = dest;
    if (chargeCurrency && curr) chargeCurrency.value = curr;
    if (chargeAmount) chargeAmount.value = amt;
    if (chargeDesc) chargeDesc.value = `${rail} · Cross-Border Settlement`;
    const destReg = getEngine()?.getRegime(dest);
    if (chargeCity && destReg && destReg.country.capitals && destReg.country.capitals[0]) {
      chargeCity.value = destReg.country.capitals[0];
    }
    updateFeePreview();
  });
  btnResetDemo?.addEventListener('click', () => {
    const std = getStandards();
    records = DEFAULT_RECORDS.map((r) => ({ ...r }));
    const baseAudit = DEFAULT_AUDIT.map((a) => ({ ...a }));
    auditLog = std && typeof std.buildChainedAudit === 'function' ? std.buildChainedAudit(baseAudit).entries : baseAudit;
    saveState();
    document.dispatchEvent(new CustomEvent('valmont:resetdemo'));
    renderAll();
    showToast(getP().toast.reset);
  });

  ledgerSearch?.addEventListener('input', renderLedger);
  ledgerStatusFilter?.addEventListener('change', renderLedger);
  ledgerMethodFilter?.addEventListener('change', renderLedger);

  ledgerTbody.addEventListener('click', (event) => {
    const checkoutBtn = event.target.closest('[data-open-checkout]');
    if (checkoutBtn) {
      openCheckoutModal(checkoutBtn.dataset.openCheckout, true);
      return;
    }
    const delBtn = event.target.closest('[data-delete-id]');
    if (delBtn) {
      const id = delBtn.dataset.deleteId;
      records = records.filter((r) => r.id !== id);
      saveState();
      pushAudit(`${id} · Removed from active ledger`, 'DORA Audit');
      renderAll();
      showToast(getP().toast.deleted);
    }
  });

  chargeCloseTriggers.forEach((el) => el.addEventListener('click', closeChargeModal));
  checkoutCloseTriggers.forEach((el) => el.addEventListener('click', closeCheckoutModal));

  document.getElementById('btn-fill-taxid-example')?.addEventListener('click', () => {
    const eng = getEngine();
    const jCode = chargeJurisdiction?.value || (eng ? eng.getActiveCountryCode() : 'BR');
    const reg = eng ? eng.getRegime(jCode) : getActiveRegime();
    if (reg && chargeTaxId) {
      chargeTaxId.value = reg.taxId.example;
      if (chargeFormError) chargeFormError.textContent = '';
      updateFeePreview();
    }
  });

  document.getElementById('btn-fill-lei-example')?.addEventListener('click', () => {
    const std = getStandards();
    const eng = getEngine();
    const jCode = chargeJurisdiction?.value || (eng ? eng.getActiveCountryCode() : 'BR');
    if (std && chargeLei) {
      chargeLei.value = std.getSampleLeiForCountry(jCode);
      updateFeePreview();
    }
  });

  chargeJurisdiction?.addEventListener('change', () => {
    const reg = getEngine()?.getRegime(chargeJurisdiction.value);
    if (reg && chargeCurrency) chargeCurrency.value = reg.country.currency;
    updateFeePreview();
  });

  [chargeClient, chargeTaxId, chargeLei, chargeCity, chargeAmount, chargeCurrency, chargeMethod].forEach((el) => {
    el?.addEventListener('input', updateFeePreview);
    el?.addEventListener('change', updateFeePreview);
  });

  newChargeForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const p = getP();
    const j = getJ();
    const eng = getEngine();
    const sec = getSec();
    const clean = (v, max) => (sec ? sec.sanitizeText(v, max) : String(v || '').trim().slice(0, max));
    const client = clean(chargeClient?.value, 140);
    const desc = clean(chargeDesc?.value, 140);
    const taxId = clean(chargeTaxId?.value, 40);
    const city = clean(chargeCity?.value, 35);
    const lei = clean(chargeLei?.value, 20).replace(/\s+/g, '').toUpperCase();
    const jurisdiction = chargeJurisdiction?.value || (eng ? eng.getActiveCountryCode() : 'BR');
    const targetRegime = eng ? eng.getRegime(jurisdiction) : getActiveRegime();
    const amount = sec ? sec.clampAmount(parseFloat(chargeAmount?.value || '0'), 0, 1e12) : parseFloat(chargeAmount?.value || '0');
    const currency = chargeCurrency?.value || (targetRegime ? targetRegime.country.currency : 'USD');
    const method = chargeMethod?.value || 'pix';
    const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(chargeDue?.value || '') ? chargeDue.value : new Date().toISOString().slice(0, 10);

    if (client.length < 2 || desc.length < 2 || !Number.isFinite(amount) || amount <= 0) {
      if (chargeFormError) chargeFormError.textContent = p.chargeModal.validationError;
      return;
    }

    const std = getStandards();
    if (lei && std && !std.validateLei(lei)) {
      if (chargeFormError) {
        chargeFormError.textContent = `Invalid ISO 17442 LEI (MOD 97-10 check failed). Example: ${std.getSampleLeiForCountry(jurisdiction)}`;
      }
      return;
    }

    // Country-specific Tax ID format check
    if (targetRegime && !targetRegime.taxId.validate(taxId)) {
      if (chargeFormError) {
        chargeFormError.textContent = `${j.taxIdInvalid || 'Invalid Tax ID'} (${targetRegime.taxId.label} · ex.: ${targetRegime.taxId.example})`;
      }
      return;
    }

    // OFAC / UN Sanctions & Limited Recognition SWIFT Wire Enforcement
    if (targetRegime && targetRegime.sanctions.blockWire && method === 'swift') {
      if (chargeFormError) {
        chargeFormError.textContent = j.wireBlockedError || 'Cross-border SWIFT wires are restricted for this jurisdiction.';
      }
      pushAudit(`BLOCKED SWIFT attempt to ${jurisdiction} (${client}) — ${targetRegime.sanctions.label}`, 'OFAC · UN Sanctions');
      return;
    }

    const seq = sec ? sec.secureRandomInt(8500, 9899) : Math.floor(8500 + Math.random() * 1400);
    const compactDate = dueDate.replace(/-/g, '');
    const id = `VLM-${new Date().getFullYear()}-${seq}`;
    const newRecord = {
      id,
      isoId: `E2E-${jurisdiction}-VLM${compactDate}-${seq}`,
      client,
      taxId,
      city: city || (targetRegime && targetRegime.country.capitals && targetRegime.country.capitals[0]) || '',
      lei: lei || '',
      jurisdiction,
      desc,
      method,
      currency,
      amount,
      dueDate,
      status: 'pending'
    };
    if (method === 'escrow' || isEddRequired(newRecord)) {
      newRecord.status = 'processing';
    }

    records.unshift(newRecord);
    saveState();
    pushAudit(
      `${id} · ${client} (${jurisdiction}) · Issued ${getRailRule(method, targetRegime).name} (${isEddRequired(newRecord) ? 'EDD' : 'KYC OK'})`,
      targetRegime ? `${targetRegime.fiu} · ISO 20022` : 'FATF · ISO 20022'
    );

    newChargeForm.reset();
    setDefaultDueDate();
    closeChargeModal();
    renderAll();
    showToast(p.toast.created);
    openCheckoutModal(newRecord.id, true);
  });

  checkoutBody?.addEventListener('click', (event) => {
    const copyBtn = event.target.closest('[data-copy-payload]');
    if (copyBtn) {
      const target = checkoutBody.querySelector('#copy-target');
      const text = target ? target.textContent.trim() : '';
      if (text && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      const p = getP();
      copyBtn.textContent = p.checkoutModal.copiedBtn;
      showToast(p.toast.copied);
      setTimeout(() => {
        copyBtn.textContent = p.checkoutModal.copyBtn;
      }, 2000);
      return;
    }

    const confirmBtn = event.target.closest('[data-confirm-settle]');
    if (confirmBtn) {
      const scaCheck = checkoutBody.querySelector('#sca-confirm-check');
      const scaErr = checkoutBody.querySelector('#sca-error');
      if (scaCheck && !scaCheck.checked) {
        if (scaErr) scaErr.textContent = getC().treasuryExtras.scaRequired;
        return;
      }
      const id = confirmBtn.dataset.confirmSettle;
      settleRecord(id);
      openCheckoutModal(id, false);
      return;
    }

    const printBtn = event.target.closest('[data-print-receipt]');
    if (printBtn) {
      printReceipt(printBtn.dataset.printReceipt);
      return;
    }

    const painBtn = event.target.closest('[data-export-pain001]');
    if (painBtn) exportPain001(painBtn.dataset.exportPain001);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (chargeModal?.classList.contains('is-open')) closeChargeModal();
      if (checkoutModal?.classList.contains('is-open')) closeCheckoutModal();
    }
  });

  document.addEventListener('valmont:langchange', () => {
    populateGlobalSelects();
    renderAll();
  });

  document.addEventListener('valmont:countrychange', (event) => {
    const regime = event.detail && event.detail.regime;
    if (regime) {
      displayCurrency = regime.country.currency;
      if (corridorDestSelect) corridorDestSelect.value = '';
      populateGlobalSelects();
      setDefaultDueDate();
      pushAudit(
        `Switched active jurisdiction to ${regime.country.nameEn} (${regime.code} · ${regime.country.currency})`,
        `${regime.centralBank} · ${regime.fiu}`
      );
    }
    renderAll();
  });

  document.addEventListener('valmont:fxupdated', renderAll);

  document.addEventListener('valmont:audit', (event) => {
    const d = event.detail || {};
    if (d.msg) pushAudit(d.msg, d.norm || 'DORA Audit');
  });

  document.addEventListener('valmont:prefillcharge', (event) => {
    const d = event.detail || {};
    openChargeModal(d.method || 'pix');
    if (chargeClient && d.client) chargeClient.value = d.client;
    if (chargeDesc && d.desc) chargeDesc.value = d.desc;
    if (chargeTaxId && d.taxId) chargeTaxId.value = d.taxId;
    if (chargeJurisdiction && d.jurisdiction) chargeJurisdiction.value = d.jurisdiction;
    if (chargeCity && d.city) chargeCity.value = d.city;
    if (chargeLei && d.lei) chargeLei.value = d.lei;
    if (chargeCurrency && d.currency) chargeCurrency.value = d.currency;
    if (chargeAmount && d.amount) chargeAmount.value = String(d.amount);
    updateFeePreview();
  });

  document.addEventListener('valmont:treasurycredit', (event) => {
    const d = event.detail || {};
    if (!d.amount || d.amount <= 0) return;
    const sec = getSec();
    const seq = sec ? sec.secureRandomInt(9000, 9899) : Math.floor(9000 + Math.random() * 900);
    const today = new Date().toISOString().slice(0, 10);
    const id = `VLM-${new Date().getFullYear()}-${seq}`;
    const jCode = d.jurisdiction || (getActiveRegime() ? getActiveRegime().code : 'BR');
    const recStatus = d.status === 'pending' || d.status === 'processing' ? d.status : 'paid';
    const prefix = recStatus === 'paid' ? 'DIV' : 'SRV';
    records.unshift({
      id,
      isoId: `E2E-${jCode}-${prefix}${today.replace(/-/g, '')}-${seq}`,
      client: d.client || 'Exchange Clearing · Dividends',
      taxId: d.taxId || 'CLEARING-01',
      city: d.city || '',
      lei: d.lei || '',
      jurisdiction: jCode,
      desc: d.desc || 'Dividend Distribution',
      method: d.method || 'pix',
      currency: d.currency || displayCurrency,
      amount: d.amount,
      dueDate: d.dueDate || today,
      status: recStatus
    });
    saveState();
    pushAudit(
      `${id} · ${d.client} · ${recStatus === 'paid' ? 'Settled' : 'Contracted'} (${formatMoney(d.amount, d.currency || displayCurrency)})`,
      d.norm || 'Dividends Clearing'
    );
    renderAll();
  });

  // Boot Treasury OS with active jurisdiction currency
  const initialRegime = getActiveRegime();
  if (initialRegime) displayCurrency = initialRegime.country.currency;
  records = loadRecords();
  auditLog = loadAudit();
  setDefaultDueDate();
  populateGlobalSelects();
  renderAll();
})();
