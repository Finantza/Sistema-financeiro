/**
 * VALMONT PRIVATE — Global Credit (Consignação / DTI / Usury / Sharia Murabaha)
 * & Global Equities Desk Engine (Country-Adaptive Exchanges, Benchmarks & WHT)
 *
 * Dynamically obeys window.VALMONT_ENGINE.getActiveRegime() across all 248 jurisdictions:
 *  - Tab 02: Local credit modalities, statutory DTI/margin limits, usury rate caps,
 *            local effective rate indicator (CET/APR/TAEG/CAT/CAE/EIR), conditional
 *            credit tax (IOF/Stamp Duty only where statutory), and Sharia-compliant
 *            Murabaha (Zero-Riba) financing mode.
 *  - Tab 03: Local exchange & blue chips + global holdings, local benchmark & risk-free
 *            rate in 12M SVG chart, local settlement cycle (T+1/T+2), suitability norm,
 *            local exchange/FTT/Stamp Duty fees, and dividend WHT (JCP restricted to BR).
 */

(() => {
  'use strict';

  const CONSIG_KEY = 'valmont_credit_v2';
  const EQUITIES_KEY = 'valmont_equities_v2';

  const GLOBAL_CORE_STOCKS = {
    AAPL: { name: 'Apple Inc.', market: 'NASDAQ', currency: 'USD', price: 248.4, dy: 0.0045 },
    MSFT: { name: 'Microsoft Corp.', market: 'NASDAQ', currency: 'USD', price: 446.2, dy: 0.0072 },
    NVDA: { name: 'NVIDIA Corp.', market: 'NASDAQ', currency: 'USD', price: 142.8, dy: 0.0003 },
    IVV: { name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.5, dy: 0.0132 },
    SCHD: { name: 'Schwab US Dividend Equity', market: 'NYSE', currency: 'USD', price: 84.1, dy: 0.0365 },
    NESN_SW: { ticker: 'NESN.SW', name: 'Nestlé S.A.', market: 'SIX', currency: 'CHF', price: 86.4, dy: 0.035 },
    SAP_DE: { ticker: 'SAP.DE', name: 'SAP SE', market: 'Xetra', currency: 'EUR', price: 238.5, dy: 0.011 },
    ITUB4: { name: 'Itaú Unibanco PN', market: 'B3', currency: 'BRL', price: 36.85, dy: 0.072 },
    VALE3: { name: 'Vale S.A. ON', market: 'B3', currency: 'BRL', price: 61.4, dy: 0.094 },
    PETR4: { name: 'Petrobras PN', market: 'B3', currency: 'BRL', price: 38.9, dy: 0.138 }
  };

  const DEFAULT_CONTRACTS = [
    {
      id: 'CRD-2026-4101',
      client: 'Dr. Marcelo Silveira Ramos',
      jurisdiction: 'BR',
      currency: 'BRL',
      facilityShort: 'SIAPE',
      channel: 'SIAPE · SOUGOV',
      principal: 95000,
      term: 60,
      rateMonth: 0.0155,
      effectiveYear: 0.2185,
      installment: 2445.12,
      savings: 14820,
      sharia: false,
      status: 'averbado'
    },
    {
      id: 'CRD-2026-4102',
      client: 'Sterling Holdings LLC',
      jurisdiction: 'US',
      currency: 'USD',
      facilityShort: 'SBLOC Private',
      channel: 'DTC / Prime Custody',
      principal: 180000,
      term: 48,
      rateMonth: 0.0056,
      effectiveYear: 0.0693,
      installment: 4301.25,
      savings: 12400,
      sharia: false,
      status: 'averbado'
    },
    {
      id: 'CRD-2026-4103',
      client: 'Al-Mansoor Family Office',
      jurisdiction: 'SA',
      currency: 'SAR',
      facilityShort: 'Murabaha SA',
      channel: 'SAMA Sharia Board',
      principal: 350000,
      term: 48,
      rateMonth: 0.0038,
      effectiveYear: 0.0456,
      installment: 8154.0,
      savings: 18200,
      sharia: true,
      status: 'averbado'
    },
    {
      id: 'CRD-2026-4104',
      client: 'Bergmann Wealth AG',
      jurisdiction: 'CH',
      currency: 'CHF',
      facilityShort: 'Lombard CH',
      channel: 'SIX SIS Custody LTV',
      principal: 240000,
      term: 36,
      rateMonth: 0.0029,
      effectiveYear: 0.0354,
      installment: 7025.8,
      savings: 9600,
      sharia: false,
      status: 'portabilidade'
    }
  ];

  const DEFAULT_HOLDINGS = [
    { ticker: 'IVV', qty: 95, avgPrice: 528.0 },
    { ticker: 'MSFT', qty: 80, avgPrice: 392.5 },
    { ticker: 'SCHD', qty: 420, avgPrice: 77.4 },
    { ticker: 'NESN.SW', qty: 320, avgPrice: 81.0 },
    { ticker: 'SAP.DE', qty: 90, avgPrice: 204.0 },
    { ticker: 'ITUB4', qty: 3500, avgPrice: 31.2 },
    { ticker: 'VALE3', qty: 1800, avgPrice: 58.6 }
  ];

  /* ==========================================================================
     STATE & HELPERS
     ========================================================================== */
  let consigContracts = [];
  let holdings = [];
  let orderSide = 'buy';
  let amortMode = 'price';
  let fxShockPct = 0;
  let dividendsCreditedForCountry = {};
  let activeMarketUniverse = {};
  const allStocksCatalog = {};

  const indexAllCatalogStocks = () => {
    Object.entries(GLOBAL_CORE_STOCKS).forEach(([k, s]) => {
      const sym = s.ticker || k;
      allStocksCatalog[sym] = { name: s.name, market: s.market, currency: s.currency, price: s.price, dy: s.dy };
    });
    const std = window.VALMONT_STANDARDS;
    if (std && Array.isArray(std.DIGITAL_REGULATED_ASSETS)) {
      std.DIGITAL_REGULATED_ASSETS.forEach((s) => {
        allStocksCatalog[s.ticker] = { name: s.name, market: s.market, currency: s.currency, price: s.price, dy: s.dy, carf: true };
      });
    }
    const eng = getEngine();
    if (eng) {
      eng.getAllJurisdictions().forEach((j) => {
        const r = eng.getRegime(j.code);
        if (r && r.equities && Array.isArray(r.equities.localStocks)) {
          r.equities.localStocks.forEach((s) => {
            if (!allStocksCatalog[s.ticker]) {
              allStocksCatalog[s.ticker] = { name: s.name, market: s.market, currency: s.currency, price: s.price, dy: s.dy };
            }
          });
        }
      });
    }
  };

  const getEngine = () => window.VALMONT_ENGINE;
  const getRegime = () => (getEngine() ? getEngine().getActiveRegime() : null);
  const getSec = () => window.VALMONT_SECURITY;

  const getLang = () => {
    const l = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
    const supported = window.VALMONT_SUPPORTED_LANGS || ['pt', 'en', 'es'];
    return supported.includes(l) ? l : 'pt';
  };

  const getDict = () => {
    const d = window.VALMONT_I18N || {};
    return d[getLang()] || d.en || d.pt || {};
  };

  const getM = () => getDict().modules || window.VALMONT_I18N?.en?.modules || window.VALMONT_I18N?.pt?.modules;
  const getJ = () => getDict().jurisdiction || window.VALMONT_I18N?.en?.jurisdiction || {};

  const convert = (amount, fromCurr, toCurr) => {
    const eng = getEngine();
    return eng ? eng.convertAmount(amount, fromCurr, toCurr) : amount;
  };

  const fmtMoney = (v, currency) => {
    const eng = getEngine();
    const curr = currency || (getRegime() ? getRegime().country.currency : 'USD');
    return eng ? eng.formatMoney(v, curr, getLang()) : `${curr} ${Number(v || 0).toFixed(2)}`;
  };

  const fmtPct = (ratio, signed = false) => {
    const sep = ['en', 'zh', 'ja'].includes(getLang()) ? '.' : ',';
    const pct = (ratio * 100).toFixed(2).replace('.', sep);
    return `${signed && ratio > 0 ? '+' : ''}${pct}%`;
  };

  const escapeHtml = (s) =>
    getSec()
      ? getSec().escapeHtml(s)
      : String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const showToast = (msg) => {
    const toast = document.getElementById('treasury-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(window.__valmontToastTimer);
    window.__valmontToastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  };

  // Suite Tabs
  const suiteTabs = document.querySelectorAll('[data-suite-tab]');
  const suitePanels = {
    treasury: document.getElementById('panel-treasury'),
    consignado: document.getElementById('panel-consignado'),
    equities: document.getElementById('panel-equities'),
    registry: document.getElementById('panel-registry')
  };

  // Credit / Consignado elements
  const consigForm = document.getElementById('consig-form');
  const consigClient = document.getElementById('consig-client');
  const consigConvenio = document.getElementById('consig-convenio');
  const consigIncome = document.getElementById('consig-income');
  const consigCommitted = document.getElementById('consig-committed');
  const consigAmount = document.getElementById('consig-amount');
  const consigTerm = document.getElementById('consig-term');
  const consigCurrentRate = document.getElementById('consig-current-rate');
  const consigError = document.getElementById('consig-error');
  const btnPortability = document.getElementById('btn-consig-portability');
  const consigTbody = document.getElementById('consig-tbody');
  const shariaToggle = document.getElementById('consig-sharia-toggle');
  const shariaBadge = document.getElementById('consig-sharia-badge');
  const consigEyebrowDyn = document.getElementById('consig-eyebrow-dynamic');
  const consigSubtitleDyn = document.getElementById('consig-subtitle-dynamic');
  const amortModeBtns = document.querySelectorAll('[data-amort-mode]');
  const consigExtraPayment = document.getElementById('consig-extra-payment');
  const amortTbody = document.getElementById('amort-tbody');

  // Equities elements
  const orderForm = document.getElementById('equity-order-form');
  const orderSideBtns = document.querySelectorAll('[data-order-side]');
  const fxShockBtns = document.querySelectorAll('[data-fx-shock]');
  const fxExposureBars = document.getElementById('fx-exposure-bars');
  const orderTicker = document.getElementById('order-ticker');
  const orderQty = document.getElementById('order-qty');
  const orderPriceDisplay = document.getElementById('order-price-display');
  const orderTotalDisplay = document.getElementById('order-total-display');
  const equitiesTbody = document.getElementById('equities-tbody');
  const benchmarkChart = document.getElementById('benchmark-chart');
  const benchmarkLegend = document.getElementById('benchmark-legend');
  const dividendsStrip = document.getElementById('dividends-strip');
  const btnCreditDividends = document.getElementById('btn-credit-dividends');

  if (!consigTbody || !equitiesTbody) return;

  /* ==========================================================================
     PERSISTENCE
     ========================================================================== */
  const loadList = (key, fallback, sanitizer) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const sec = getSec();
        const parsed = sec ? sec.safeJsonParse(raw, null) : JSON.parse(raw);
        const clean = sanitizer && sec ? sanitizer(parsed) : (Array.isArray(parsed) && parsed.length ? parsed : null);
        if (clean && clean.length) return clean;
      }
    } catch (_) {
      // Ignore
    }
    return fallback.map((item) => ({ ...item }));
  };

  const saveAll = () => {
    try {
      window.localStorage.setItem(CONSIG_KEY, JSON.stringify(consigContracts));
      window.localStorage.setItem(EQUITIES_KEY, JSON.stringify(holdings));
    } catch (_) {
      // Ignore
    }
  };

  /* ==========================================================================
     TAB NAVIGATION (CLICK + WAI-ARIA KEYBOARD SUPPORT, RTL-AWARE)
     ========================================================================== */
  const activateSuiteTab = (tab, moveFocus = false) => {
    const target = tab.dataset.suiteTab;
    suiteTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
    });
    Object.entries(suitePanels).forEach(([key, panel]) => {
      if (!panel) return;
      const active = key === target;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    if (moveFocus) tab.focus();
  };

  const tabArr = Array.from(suiteTabs);
  tabArr.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateSuiteTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      const isRtl = document.documentElement.dir === 'rtl';
      const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
      let nextIdx = -1;
      if (e.key === nextKey) nextIdx = (idx + 1) % tabArr.length;
      else if (e.key === prevKey) nextIdx = (idx - 1 + tabArr.length) % tabArr.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabArr.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateSuiteTab(tabArr[nextIdx], true);
      }
    });
  });

  /* ==========================================================================
     MODULE 02: COUNTRY-ADAPTIVE CREDIT, USURY CAPS & SHARIA MURABAHA ENGINE
     ========================================================================== */
  const syncCreditFormForCountry = (countryChanged = false) => {
    const regime = getRegime();
    if (!regime) return;
    const curr = regime.country.currency;
    const facilities = regime.credit.facilities || [];

    if (consigConvenio) {
      const prevVal = consigConvenio.value;
      consigConvenio.innerHTML = facilities
        .map((f) => `<option value="${escapeHtml(f.key)}">${escapeHtml(f.name)}</option>`)
        .join('');
      if (!countryChanged && facilities.some((f) => f.key === prevVal)) {
        consigConvenio.value = prevVal;
      } else if (facilities[0]) {
        consigConvenio.value = facilities[0].key;
      }
    }

    if (shariaToggle && countryChanged) {
      shariaToggle.checked = Boolean(regime.credit.shariaDefault);
    }
    if (shariaBadge) {
      shariaBadge.hidden = !Boolean(shariaToggle && shariaToggle.checked);
    }

    if (consigEyebrowDyn) {
      consigEyebrowDyn.textContent = `${regime.country.code} · ${regime.credit.legalFramework} · ${curr}`;
    }
    if (consigSubtitleDyn) {
      const capPct = (regime.credit.usuryCapAnnualPct * 100).toFixed(1);
      const dtiPct = Math.round(regime.credit.maxDtiRatio * 100);
      consigSubtitleDyn.textContent = `${regime.credit.effectiveRateLabel} · ${regime.centralBank} · DTI/Margin ≤ ${dtiPct}% · Legal Cap ≤ ${capPct}% p.a. · ${regime.taxes.creditTaxName}`;
    }

    // Update currency code in form labels (supports Latin (...) and CJK （...） parentheses)
    const setCurrencyInLabel = (forId) => {
      const lbl = document.querySelector(`label[for="${forId}"]`);
      if (lbl) lbl.textContent = lbl.textContent.replace(/[（(][A-Z$€£¥₹R$]+[）)]/g, `(${curr})`);
    };
    setCurrencyInLabel('consig-income');
    setCurrencyInLabel('consig-committed');
    setCurrencyInLabel('consig-amount');

    // Update summary labels for effective rate & credit tax
    const cetLabel = document.querySelector('[data-i18n="modules.consignado.summary.cetYear"]');
    if (cetLabel) cetLabel.textContent = regime.credit.effectiveRateLabel;
    const taxLabel = document.querySelector('[data-i18n="modules.consignado.summary.iof"]');
    if (taxLabel) taxLabel.textContent = regime.taxes.creditTaxName;

    // Update KPI hints dynamically for active jurisdiction (removing BR-only hardcoding)
    const setHint = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const isShariaNow = Boolean(shariaToggle && shariaToggle.checked);
    setHint('consig-hint-1', `${regime.country.code} · DTI ≤ ${Math.round(regime.credit.maxDtiRatio * 100)}%`);
    setHint('consig-hint-2', facilities.map((f) => f.short).slice(0, 3).join(' · '));
    setHint('consig-hint-3', isShariaNow ? 'AAOIFI Sharia · Zero-Riba' : `Cap ≤ ${(regime.credit.usuryCapAnnualPct * 100).toFixed(1)}% p.a.`);
    setHint('consig-hint-4', regime.credit.legalFramework);

    // Rescale default demo simulator inputs into local currency only when country changes
    if (countryChanged) {
      const incLocal = Math.max(100, Math.round(convert(3200, 'USD', curr)));
      const commLocal = Math.max(0, Math.round(convert(250, 'USD', curr)));
      const amtLocal = Math.max(500, Math.round(convert(15000, 'USD', curr)));
      if (consigIncome) consigIncome.value = String(incLocal);
      if (consigCommitted) consigCommitted.value = String(commLocal);
      if (consigAmount) consigAmount.value = String(amtLocal);
      if (consigExtraPayment) consigExtraPayment.value = '0';
      if (consigCurrentRate && facilities[0]) {
        consigCurrentRate.value = Number(((facilities[0].rateMonth + 0.004) * 100).toFixed(2)).toString();
      }
    }
  };

  const calcPmt = (principal, rateMonth, months) => {
    if (rateMonth <= 0) return principal / months;
    return (principal * rateMonth) / (1 - Math.pow(1 + rateMonth, -months));
  };

  const simulateCredit = () => {
    const regime = getRegime();
    const curr = regime ? regime.country.currency : 'USD';
    const facilities = (regime && regime.credit.facilities) || [];
    const selectedKey = consigConvenio?.value || (facilities[0] && facilities[0].key);
    const fac = facilities.find((f) => f.key === selectedKey) || facilities[0] || {
      key: 'lombard',
      short: 'Credit',
      channel: 'Clearing',
      rateMonth: 0.008,
      marginRatio: 0.35,
      maxTerm: 60
    };

    const isSharia = Boolean(shariaToggle && shariaToggle.checked);
    const income = Math.max(0, parseFloat(consigIncome?.value || '0') || 0);
    const committed = Math.max(0, parseFloat(consigCommitted?.value || '0') || 0);
    const amount = Math.max(0, parseFloat(consigAmount?.value || '0') || 0);
    const maxTerm = fac.maxTerm || 84;
    const rawTerm = Math.max(6, parseInt(consigTerm?.value || '48', 10) || 48);
    const term = Math.min(rawTerm, maxTerm);
    const currentRate = Math.max(0, parseFloat(consigCurrentRate?.value || '1.50') || 1.5) / 100;

    const maxMargin = Math.max(0, income * fac.marginRatio - committed);

    // Conditional credit tax (ONLY where statutory, e.g., IOF in BR, Stamp Duty in PT/CL/CO/IT/IN)
    const days = Math.min(term * 30, 365);
    const fixedPct = isSharia ? 0 : (regime ? regime.taxes.creditFixedPct || 0 : 0);
    const dailyPct = isSharia ? 0 : (regime ? regime.taxes.creditDailyPct || 0 : 0);
    const creditTax = amount * (fixedPct + dailyPct * days);

    let installment = 0;
    let effectiveYear = 0;

    if (isSharia) {
      // Sharia-compliant Murabaha: fixed profit markup (Zero-Riba, no interest compounding)
      const totalProfit = amount * fac.rateMonth * term * 0.65;
      installment = (amount + totalProfit) / term;
      effectiveYear = (totalProfit / Math.max(amount, 1)) / (term / 12);
    } else {
      const financed = amount + creditTax;
      installment = calcPmt(financed, fac.rateMonth, term);
      const approxMonthly = fac.rateMonth + (creditTax / Math.max(amount, 1)) / Math.min(term, 18);
      effectiveYear = Math.pow(1 + approxMonthly, 12) - 1;
    }

    const oldInstallment = isSharia
      ? (amount + amount * currentRate * term * 0.65) / term
      : calcPmt(amount, currentRate, term);
    const portEconomy = Math.max(0, (oldInstallment - installment) * term);
    const usuryCap = regime ? regime.credit.usuryCapAnnualPct : 0.35;
    const exceedsUsury = effectiveYear > usuryCap;
    const marginOk = amount > 0 && installment <= maxMargin && !exceedsUsury;

    return {
      curr,
      fac,
      isSharia,
      income,
      committed,
      amount,
      term,
      maxMargin,
      creditTax,
      installment,
      effectiveYear,
      portEconomy,
      usuryCap,
      exceedsUsury,
      marginOk
    };
  };

  const syncTermOptionsForFacility = () => {
    const regime = getRegime();
    if (!regime || !consigTerm) return;
    const facilities = regime.credit.facilities || [];
    const selectedKey = consigConvenio?.value || (facilities[0] && facilities[0].key);
    const fac = facilities.find((f) => f.key === selectedKey) || facilities[0];
    const maxTerm = (fac && fac.maxTerm) || 84;
    const standardTerms = [12, 24, 36, 48, 60, 72, 84, 96, 120].filter((t) => t <= maxTerm);
    const prev = parseInt(consigTerm.value || '48', 10);
    consigTerm.innerHTML = standardTerms.map((t) => `<option value="${t}">${t}x</option>`).join('');
    consigTerm.value = String(standardTerms.includes(prev) ? prev : standardTerms[Math.min(2, standardTerms.length - 1)]);
  };

  const renderCreditSimulation = () => {
    const m = getM().consignado;
    const j = getJ();
    const regime = getRegime();
    const sim = simulateCredit();
    if (shariaBadge) shariaBadge.hidden = !sim.isSharia;
    const hint3 = document.getElementById('consig-hint-3');
    if (hint3 && regime) {
      hint3.textContent = sim.isSharia
        ? 'AAOIFI Sharia · Zero-Riba'
        : `Cap ≤ ${(regime.credit.usuryCapAnnualPct * 100).toFixed(1)}% p.a.`;
    }

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setEl('consig-kpi-margin', fmtMoney(sim.maxMargin, sim.curr));
    setEl('sim-installment', fmtMoney(sim.installment, sim.curr));
    setEl('sim-rate', sim.isSharia ? `${fmtPct(sim.fac.rateMonth)} Murabaha` : `${fmtPct(sim.fac.rateMonth)} /mo`);
    setEl('sim-cet', `${fmtPct(sim.effectiveYear)} p.a.`);
    setEl('sim-iof', fmtMoney(sim.creditTax, sim.curr));
    setEl('sim-port-economy', fmtMoney(sim.portEconomy, sim.curr));

    const statusEl = document.getElementById('sim-margin-status');
    if (statusEl) {
      if (sim.exceedsUsury) {
        statusEl.textContent = j.usuryWarning || 'Exceeds statutory rate cap';
        statusEl.className = 'pnl-neg';
      } else {
        statusEl.textContent = sim.marginOk ? m.marginOk : m.marginExceeded;
        statusEl.className = sim.marginOk ? 'pnl-pos' : 'pnl-neg';
      }
    }

    renderAmortizationPanel(sim);
  };

  const renderAmortizationPanel = (sim) => {
    const std = window.VALMONT_STANDARDS;
    if (!std || !amortTbody || typeof std.buildAmortizationSchedule !== 'function') return;
    const sched = std.buildAmortizationSchedule(sim.amount + sim.creditTax, sim.fac.rateMonth, sim.term, amortMode, sim.isSharia);
    const extra = Math.max(0, parseFloat(consigExtraPayment?.value || '0') || 0);
    const impact = std.calcExtraPaymentImpact(sim.amount + sim.creditTax, sim.fac.rateMonth, sim.term, extra, sim.isSharia);

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const modeLabel = sched.mode === 'murabaha' ? 'AAOIFI Murabaha' : sched.mode.toUpperCase();
    amortModeBtns.forEach((b) => {
      b.disabled = Boolean(sim.isSharia);
    });
    setEl('amort-active-mode', modeLabel);
    setEl('amort-total-paid', fmtMoney(sched.totalPaid, sim.curr));
    setEl('amort-total-cost', fmtMoney(sched.totalCost, sim.curr));
    setEl('amort-months-saved', impact.monthsSaved > 0 ? `-${impact.monthsSaved}m (${impact.newTerm}x)` : `${sim.term}x`);
    setEl('amort-interest-saved', fmtMoney(impact.interestSaved, sim.curr));

    amortTbody.innerHTML = sched.milestones
      .map(
        (row) => `
        <tr>
          <td>#${row.month}</td>
          <td class="is-num"><strong>${fmtMoney(row.installment, sim.curr)}</strong></td>
          <td class="is-num">${fmtMoney(row.principal, sim.curr)}</td>
          <td class="is-num">${fmtMoney(row.cost, sim.curr)}</td>
          <td class="is-num">${fmtMoney(row.balance, sim.curr)}</td>
        </tr>`
      )
      .join('');
  };

  const renderCreditKpisAndLedger = () => {
    const m = getM().consignado;
    const regime = getRegime();
    const localCurr = regime ? regime.country.currency : 'USD';
    const active = consigContracts.filter((c) => c.status !== 'quitado');

    const volumeLocal = active.reduce((s, c) => s + convert(c.principal, c.currency || 'BRL', localCurr), 0);
    const avgRate = active.length ? active.reduce((s, c) => s + c.rateMonth, 0) / active.length : 0.006;
    const totalSavingsLocal = consigContracts.reduce((s, c) => s + convert(c.savings || 0, c.currency || 'BRL', localCurr), 0);

    const volEl = document.getElementById('consig-kpi-volume');
    const rateEl = document.getElementById('consig-kpi-rate');
    const savEl = document.getElementById('consig-kpi-savings');
    if (volEl) volEl.textContent = fmtMoney(volumeLocal, localCurr);
    if (rateEl) rateEl.textContent = `${fmtPct(avgRate)} /mo`;
    if (savEl) savEl.textContent = fmtMoney(totalSavingsLocal, localCurr);

    const statusCss = { averbado: 'paid', portabilidade: 'processing', quitado: 'pending' };

    consigTbody.innerHTML = consigContracts
      .map((c) => {
        const statusText = m.status[c.status] || c.status;
        const cCurr = c.currency || 'BRL';
        return `
          <tr>
            <td data-label="${escapeHtml(m.colContract)}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(c.client)}</span>
                <span class="ledger-client__ref">${escapeHtml(c.id)} · ${escapeHtml(c.jurisdiction || 'BR')} ${c.sharia ? '· SHARIA' : ''}</span>
              </div>
            </td>
            <td data-label="${escapeHtml(m.colConvenio)}">
              <span class="method-pill">${escapeHtml(c.facilityShort || 'Credit')} · ${escapeHtml(c.channel || '')}</span>
            </td>
            <td data-label="${escapeHtml(m.colInstallment)}">
              <strong>${fmtMoney(c.installment, cCurr)}</strong> × ${c.term}m
            </td>
            <td data-label="${escapeHtml(m.colCet)}">
              ${fmtPct(c.rateMonth)} · <span class="iso-code">${c.sharia ? 'Murabaha' : 'APR/CET'} ${fmtPct(c.effectiveYear || c.cetYear || 0)}</span>
            </td>
            <td class="is-num" data-label="${escapeHtml(m.colBalance)}">
              <strong>${fmtMoney(c.status === 'quitado' ? 0 : c.principal, cCurr)}</strong>
            </td>
            <td data-label="${escapeHtml(m.colStatus)}">
              <span class="status-badge status-badge--${statusCss[c.status] || 'paid'}">${escapeHtml(statusText)}</span>
            </td>
            <td class="is-actions" data-label="${escapeHtml(m.colActions)}">
              <div class="row-actions">
                ${
                  c.status !== 'quitado'
                    ? `<button type="button" class="row-btn row-btn--gold" data-settle-consig="${escapeHtml(c.id)}">${escapeHtml(m.actionSettle)}</button>`
                    : `<span class="iso-code">${escapeHtml(m.actionDone)}</span>`
                }
              </div>
            </td>
          </tr>`;
      })
      .join('');
  };

  const registerCredit = (mode) => {
    const m = getM().consignado;
    const j = getJ();
    const regime = getRegime();
    const sim = simulateCredit();
    const sec = getSec();
    const client = sec ? sec.sanitizeText(consigClient?.value, 140) : (consigClient?.value || '').trim();

    if (sim.exceedsUsury) {
      if (consigError) consigError.textContent = j.usuryWarning || 'Exceeds legal rate cap.';
      return;
    }
    if (client.length < 3 || sim.amount <= 0 || (!sim.marginOk && mode === 'averbado')) {
      if (consigError) consigError.textContent = m.validationError;
      return;
    }
    if (consigError) consigError.textContent = '';

    const seq = sec ? sec.secureRandomInt(4200, 9199) : Math.floor(4200 + Math.random() * 5000);
    const id = `CRD-${new Date().getFullYear()}-${seq}`;
    consigContracts.unshift({
      id,
      client,
      jurisdiction: regime ? regime.code : 'BR',
      currency: sim.curr,
      facilityShort: sim.fac.short,
      channel: sim.isSharia ? 'AAOIFI Sharia Murabaha' : sim.fac.channel,
      principal: sim.amount,
      term: sim.term,
      rateMonth: sim.fac.rateMonth,
      effectiveYear: sim.effectiveYear,
      installment: sim.installment,
      savings: sim.portEconomy,
      sharia: sim.isSharia,
      status: mode
    });

    saveAll();
    if (consigClient) consigClient.value = '';
    renderCreditKpisAndLedger();
    renderCreditSimulation();

    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: {
          msg: `${id} · ${client} (${regime ? regime.code : 'GLOBAL'}) · ${sim.fac.short} ${sim.isSharia ? '[Sharia Murabaha]' : ''} (${fmtPct(sim.effectiveYear)})`,
          norm: sim.isSharia ? 'AAOIFI Sharia · Zero-Riba' : (regime ? regime.credit.legalFramework : 'Credit Compliance')
        }
      })
    );
    showToast(mode === 'portabilidade' ? m.toastPortability : m.toastCreated);
  };

  consigConvenio?.addEventListener('change', () => {
    syncTermOptionsForFacility();
    renderCreditSimulation();
  });

  [consigIncome, consigCommitted, consigAmount, consigTerm, consigCurrentRate, shariaToggle, consigExtraPayment].forEach((el) => {
    el?.addEventListener('input', renderCreditSimulation);
    el?.addEventListener('change', renderCreditSimulation);
  });

  amortModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (shariaToggle && shariaToggle.checked) return;
      amortMode = btn.dataset.amortMode === 'sac' ? 'sac' : 'price';
      amortModeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderCreditSimulation();
    });
  });

  document.getElementById('btn-export-amort-csv')?.addEventListener('click', () => {
    const std = window.VALMONT_STANDARDS;
    const sec = getSec();
    const regime = getRegime();
    if (!std) return;
    const sim = simulateCredit();
    const sched = std.buildAmortizationSchedule(sim.amount + sim.creditTax, sim.fac.rateMonth, sim.term, amortMode, sim.isSharia);
    const cell = (v) => (sec ? sec.sanitizeCsvCell(v) : `"${String(v).replace(/"/g, '""')}"`);
    const header = ['Month', 'System', 'Currency', 'Installment', 'Principal', 'Interest_Or_Profit', 'Remaining_Balance'];
    const rows = sched.milestones.map((row) =>
      [row.month, sched.mode.toUpperCase(), sim.curr, row.installment.toFixed(2), row.principal.toFixed(2), row.cost.toFixed(2), row.balance.toFixed(2)]
        .map(cell)
        .join(',')
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `valmont-amortization-${regime ? regime.code.toLowerCase() : 'global'}-${sched.mode}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: { msg: `Exported ${sched.mode.toUpperCase()} amortization CSV (${sim.term}x · ${sim.curr})`, norm: regime ? regime.credit.legalFramework : 'Credit' }
      })
    );
    showToast(getJ().toastAmortExported || 'Amortization schedule CSV exported.');
  });

  consigForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    registerCredit('averbado');
  });

  btnPortability?.addEventListener('click', () => registerCredit('portabilidade'));

  consigTbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-settle-consig]');
    if (!btn) return;
    const item = consigContracts.find((c) => c.id === btn.dataset.settleConsig);
    if (!item) return;
    item.status = 'quitado';
    saveAll();
    renderCreditKpisAndLedger();
    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: {
          msg: `${item.id} · ${item.client} (${item.jurisdiction || 'BR'}) · Early settlement completed`,
          norm: item.sharia ? 'AAOIFI Ibra (Rebate)' : 'Consumer Protection'
        }
      })
    );
    showToast(getM().consignado.toastSettled);
  });

  /* ==========================================================================
     MODULE 03: COUNTRY-ADAPTIVE EQUITIES DESK, BENCHMARK CHART & DIVIDEND WHT
     ========================================================================== */
  const rebuildMarketUniverse = () => {
    const regime = getRegime();
    const map = {};
    // Active country local exchange stocks FIRST
    if (regime && regime.equities && Array.isArray(regime.equities.localStocks)) {
      regime.equities.localStocks.forEach((s) => {
        map[s.ticker] = { name: s.name, market: s.market, currency: s.currency, price: s.price, dy: s.dy, local: true };
      });
    }
    // Global core equities
    Object.entries(GLOBAL_CORE_STOCKS).forEach(([k, s]) => {
      const sym = s.ticker || k;
      if (!map[sym]) {
        map[sym] = { name: s.name, market: s.market, currency: s.currency, price: s.price, dy: s.dy, local: false };
      }
    });
    // Regulated Tokenized Assets & MiCA EMT Stablecoins (CARF / CRS 2.0 Tracked)
    const std = window.VALMONT_STANDARDS;
    if (std && Array.isArray(std.DIGITAL_REGULATED_ASSETS)) {
      std.DIGITAL_REGULATED_ASSETS.forEach((s) => {
        if (!map[s.ticker]) {
          map[s.ticker] = { name: s.name, market: s.market, currency: s.currency, price: s.price, dy: s.dy, local: false, carf: true };
        }
      });
    }
    activeMarketUniverse = map;
  };

  const populateTickerSelect = (countryChanged = false) => {
    rebuildMarketUniverse();
    if (!orderTicker) return;
    const current = orderTicker.value;
    const keys = Object.keys(activeMarketUniverse);
    orderTicker.innerHTML = keys
      .map((sym) => {
        const info = activeMarketUniverse[sym];
        return `<option value="${escapeHtml(sym)}">${escapeHtml(sym)} · ${escapeHtml(info.name)} (${escapeHtml(info.market)} · ${escapeHtml(info.currency)})</option>`;
      })
      .join('');
    orderTicker.value = !countryChanged && activeMarketUniverse[current] ? current : keys[0];
  };

  const updateEquitiesContextCopy = () => {
    const regime = getRegime();
    if (!regime) return;
    const eq = regime.equities;
    const eqEyebrow = document.querySelector('#panel-equities .treasury-topbar .eyebrow');
    if (eqEyebrow) {
      eqEyebrow.textContent = `${eq.exchange} · ${eq.settlementCycle} · ${eq.benchmarkName} · ${eq.suitabilityNorm}`;
    }
    const orderSub = document.querySelector('#equity-order-form .analytics-panel__sub');
    if (orderSub) {
      orderSub.textContent = `${eq.suitabilityNorm} · ${eq.settlementCycle} · ${eq.exchangeFeeLabel}`;
    }
    const h1 = document.getElementById('eq-hint-1');
    if (h1) h1.textContent = `${eq.exchange} · ${eq.settlementCycle}`;
    const h3 = document.getElementById('eq-hint-3');
    if (h3) h3.textContent = eq.hasJcp ? 'Dividendos + JCP (BR) · CGT 15%' : `WHT ${(eq.dividendWhtPct * 100).toFixed(0)}% · CGT ${((eq.capitalGainsTaxPct || 0) * 100).toFixed(1)}%`;
    const h4 = document.getElementById('eq-hint-4');
    if (h4) h4.textContent = `${eq.benchmarkName} · ${eq.riskFreeName}`;

    // Update T+1 Settlement Readiness & OECD CARF / CRS 2.0 Strip
    const std = window.VALMONT_STANDARDS;
    if (std) {
      const t1 = std.getSettlementTransition(regime.code);
      const carf = std.getCarfStatus(regime.code);
      const t1B = document.getElementById('t1-readiness-badge');
      const t1D = document.getElementById('t1-readiness-detail');
      const cB = document.getElementById('carf-status-badge');
      const cD = document.getElementById('carf-status-detail');
      if (t1B) t1B.textContent = t1.badge;
      if (t1D) t1D.textContent = t1.detail;
      if (cB) cB.textContent = carf.code;
      if (cD) cD.textContent = carf.detail;
    }
    if (benchmarkLegend) {
      benchmarkLegend.innerHTML = `
        <span><i style="background:#DFC48E"></i>Valmont Global (+21.8%)</span>
        <span><i style="background:#7FA6E8"></i>S&amp;P 500 (+16.4%)</span>
        <span><i style="background:#9DD6B2"></i>${escapeHtml(eq.benchmarkName)} (+11.4%)</span>
        <span><i style="background:#7F899B"></i>${escapeHtml(eq.riskFreeName)} (+5.2%)</span>
      `;
    }
  };

  const updateOrderTicketPreview = () => {
    const sym = orderTicker?.value;
    const info = activeMarketUniverse[sym];
    const regime = getRegime();
    if (!info) return;
    const qty = Math.max(1, parseInt(orderQty?.value || '1', 10) || 1);
    const gross = qty * info.price;
    const feePct = regime ? regime.equities.exchangeFeePct || 0.0003 : 0.0003;
    const fees = gross * feePct;
    const total = orderSide === 'buy' ? gross + fees : Math.max(0, gross - fees);

    if (orderPriceDisplay) orderPriceDisplay.value = fmtMoney(info.price, info.currency);
    if (orderTotalDisplay) orderTotalDisplay.textContent = fmtMoney(total, info.currency);
  };

  const renderBenchmarkChart = () => {
    if (!benchmarkChart) return;
    const labelsByLang = {
      pt: ['Jan', 'Mar', 'Mai', 'Jul', 'Set', 'Nov', 'Dez'],
      en: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
      es: ['Ene', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dic'],
      fr: ['Jan', 'Mar', 'Mai', 'Juil', 'Sep', 'Nov', 'Déc'],
      de: ['Jan', 'Mär', 'Mai', 'Jul', 'Sep', 'Nov', 'Dez'],
      it: ['Gen', 'Mar', 'Mag', 'Lug', 'Set', 'Nov', 'Dic'],
      zh: ['1月', '3月', '5月', '7月', '9月', '11月', '12月'],
      ja: ['1月', '3月', '5月', '7月', '9月', '11月', '12月'],
      ar: ['يناير', 'مارس', 'مايو', 'يوليو', 'سبتمبر', 'نوفمبر', 'ديسمبر']
    };
    const labels = labelsByLang[getLang()] || labelsByLang.en;

    const seriesList = [
      { color: '#DFC48E', width: 2.3, data: [0, 4.1, 7.8, 12.2, 15.6, 19.1, 21.8] },
      { color: '#7FA6E8', width: 1.6, data: [0, 3.2, 6.4, 9.5, 11.8, 14.3, 16.4] },
      { color: '#9DD6B2', width: 1.5, data: [0, 2.1, 4.0, 6.4, 7.9, 9.8, 11.4] },
      { color: '#7F899B', width: 1.4, data: [0, 0.9, 1.8, 2.6, 3.5, 4.3, 5.2] }
    ];

    const W = 620;
    const H = 210;
    const padL = 34;
    const padR = 20;
    const padT = 18;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = 25;

    const toXY = (val, i, len) => ({
      x: padL + (i / (len - 1)) * plotW,
      y: padT + plotH - (val / maxY) * plotH
    });

    const grids = [0, 8, 16, 24]
      .map((v) => {
        const y = (padT + plotH - (v / maxY) * plotH).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4"/>
          <text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="#7F899B" font-size="9.5" font-family="Plus Jakarta Sans, sans-serif">+${v}%</text>`;
      })
      .join('');

    const paths = seriesList
      .map((s) => {
        const d = s.data
          .map((v, i) => {
            const pt = toXY(v, i, s.data.length);
            return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
          })
          .join(' ');
        return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width}"/>`;
      })
      .join('');

    const xTicks = labels
      .map((lbl, i) => {
        const x = padL + (i / (labels.length - 1)) * plotW;
        return `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#7F899B" font-size="10" font-family="Plus Jakarta Sans, sans-serif">${escapeHtml(lbl)}</text>`;
      })
      .join('');

    benchmarkChart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Equities benchmark comparison">${grids}${paths}${xTicks}</svg>`;
  };

  const getUpcomingDividends = () => {
    const regime = getRegime();
    const isBR = regime && regime.equities.hasJcp;
    const wht = regime ? regime.equities.dividendWhtPct || 0 : 0.15;
    const list = [];

    holdings.forEach((h) => {
      const info = allStocksCatalog[h.ticker] || activeMarketUniverse[h.ticker];
      if (!info || info.dy <= 0 || h.qty <= 0) return;
      const isJcp = isBR && info.market === 'B3' && (h.ticker === 'ITUB4' || h.ticker === 'VALE3');
      const rawPerShare = (info.price * info.dy) / 4;
      const perShare = rawPerShare < 0.1 ? Number(rawPerShare.toFixed(4)) : Number(rawPerShare.toFixed(2));
      const taxRate = isJcp ? 0.15 : (info.market === 'B3' && isBR ? 0 : wht);
      const gross = h.qty * rawPerShare;
      const net = gross * (1 - taxRate);
      list.push({
        ticker: h.ticker,
        type: isJcp ? 'JCP (15% IRRF)' : taxRate > 0 ? `Dividend (WHT ${(taxRate * 100).toFixed(0)}%)` : 'Dividend (0% WHT)',
        payDate: '2027-01-25',
        perShare,
        gross,
        net,
        currency: info.currency
      });
    });

    return list.slice(0, 4);
  };

  const renderEquities = () => {
    const m = getM().equities;
    const regime = getRegime();
    const localCurr = regime ? regime.country.currency : 'USD';
    const locale = getEngine() ? getEngine().getUiLocale(getLang()) : 'pt-BR';

    let totalValueLocal = 0;
    let totalCostLocal = 0;
    let annualDividendsLocal = 0;

    const rowsHtml = holdings
      .map((h) => {
        const info = allStocksCatalog[h.ticker] || activeMarketUniverse[h.ticker];
        if (!info || h.qty <= 0) return '';
        const posOrig = h.qty * info.price;
        const costOrig = h.qty * h.avgPrice;
        const pnlOrig = posOrig - costOrig;
        const pnlPct = costOrig > 0 ? pnlOrig / costOrig : 0;

        totalValueLocal += convert(posOrig, info.currency, localCurr);
        totalCostLocal += convert(costOrig, info.currency, localCurr);
        annualDividendsLocal += convert(posOrig * info.dy, info.currency, localCurr);

        return `
          <tr class="equities-row--clickable" data-pick-ticker="${escapeHtml(h.ticker)}" title="${escapeHtml(h.ticker)}">
            <td data-label="${escapeHtml(m.colAsset)}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(h.ticker)} · ${escapeHtml(info.name)}${info.carf ? '<span class="carf-pill">CARF · CRS 2.0</span>' : ''}</span>
                <span class="ledger-client__ref">${escapeHtml(info.market)} · ${escapeHtml(info.currency)}</span>
              </div>
            </td>
            <td class="is-num" data-label="${escapeHtml(m.colQty)}">${h.qty.toLocaleString(locale)}</td>
            <td class="is-num" data-label="${escapeHtml(m.colAvgPrice)}">${fmtMoney(h.avgPrice, info.currency)}</td>
            <td class="is-num" data-label="${escapeHtml(m.colLastPrice)}"><strong>${fmtMoney(info.price, info.currency)}</strong></td>
            <td class="is-num" data-label="${escapeHtml(m.colPosition)}"><strong>${fmtMoney(posOrig, info.currency)}</strong></td>
            <td class="is-num" data-label="${escapeHtml(m.colPnl)}">
              <strong class="${pnlOrig >= 0 ? 'pnl-pos' : 'pnl-neg'}">${pnlOrig >= 0 ? '+' : ''}${fmtMoney(pnlOrig, info.currency)} (${fmtPct(pnlPct, true)})</strong>
            </td>
            <td class="is-num" data-label="${escapeHtml(m.colDy)}">${fmtPct(info.dy)}</td>
          </tr>`;
      })
      .join('');

    equitiesTbody.innerHTML = rowsHtml;

    const totalPnlLocal = totalValueLocal - totalCostLocal;
    const totalPnlPct = totalCostLocal > 0 ? totalPnlLocal / totalCostLocal : 0;
    const avgDy = totalValueLocal > 0 ? annualDividendsLocal / totalValueLocal : 0;

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('eq-kpi-value', fmtMoney(totalValueLocal, localCurr));
    const pnlEl = document.getElementById('eq-kpi-pnl');
    if (pnlEl) {
      pnlEl.textContent = `${totalPnlLocal >= 0 ? '+' : ''}${fmtMoney(totalPnlLocal, localCurr)}`;
      pnlEl.className = `kpi-card__value ${totalPnlLocal >= 0 ? 'kpi-card__value--positive' : 'pnl-neg'}`;
    }
    setEl('eq-kpi-pnl-pct', fmtPct(totalPnlPct, true));
    setEl('eq-kpi-divs', fmtMoney(annualDividendsLocal, localCurr));
    setEl('eq-kpi-dy', fmtPct(avgDy));

    // Render Multi-Currency FX Exposure, CGT Tax Estimator & FX Stress Test
    renderPortfolioAnalytics(totalValueLocal, totalCostLocal, localCurr, regime);

    // Render Upcoming Declared Dividends with Country-Specific WHT (and JCP only in BR)
    if (dividendsStrip) {
      const divs = getUpcomingDividends();
      dividendsStrip.innerHTML = divs
        .map(
          (d) => `
          <div class="div-card">
            <span class="div-card__ticker">${escapeHtml(d.ticker)} · ${escapeHtml(d.type)}</span>
            <strong class="div-card__amount">${fmtMoney(d.net, d.currency)}</strong>
            <span class="div-card__meta">${escapeHtml(d.payDate)} · ${fmtMoney(d.perShare, d.currency)}/sh</span>
          </div>`
        )
        .join('');
    }
  };

  const renderPortfolioAnalytics = (totalValueLocal, totalCostLocal, localCurr, regime) => {
    const byCurr = {};
    let stressedValueLocal = 0;

    holdings.forEach((h) => {
      const info = allStocksCatalog[h.ticker] || activeMarketUniverse[h.ticker];
      if (!info || h.qty <= 0) return;
      const valLocal = convert(h.qty * info.price, info.currency, localCurr);
      byCurr[info.currency] = (byCurr[info.currency] || 0) + valLocal;
      const shockMult = info.currency === localCurr ? 1 : (1 + fxShockPct);
      stressedValueLocal += valLocal * shockMult;
    });

    if (fxExposureBars) {
      const sorted = Object.entries(byCurr)
        .map(([ccy, val]) => ({ ccy, val, pct: totalValueLocal > 0 ? Math.round((val / totalValueLocal) * 100) : 0 }))
        .sort((a, b) => b.val - a.val);
      fxExposureBars.innerHTML = sorted
        .map(
          (item) => `
          <div class="mix-row">
            <div class="mix-row__meta">
              <span>${escapeHtml(item.ccy)} ${item.ccy === localCurr ? '(Home)' : '(FX)'}</span>
              <strong>${item.pct}% · ${fmtMoney(item.val, localCurr)}</strong>
            </div>
            <div class="mix-row__track">
              <div class="mix-row__fill" style="width:${item.pct}%"></div>
            </div>
          </div>`
        )
        .join('');
    }

    const cgtRate = regime ? (regime.equities.capitalGainsTaxPct || 0) : 0.15;
    const stressedPnl = stressedValueLocal - totalCostLocal;
    const estCgt = stressedPnl > 0 ? stressedPnl * cgtRate : 0;
    const afterTaxPnl = stressedPnl - estCgt;

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setEl('stress-portfolio-val', fmtMoney(stressedValueLocal, localCurr));
    setEl('cgt-rate-badge', `${(cgtRate * 100).toFixed(1)}%`);
    setEl('cgt-est-val', fmtMoney(estCgt, localCurr));
    const afterTaxEl = document.getElementById('net-after-tax-pnl');
    if (afterTaxEl) {
      afterTaxEl.textContent = `${afterTaxPnl >= 0 ? '+' : ''}${fmtMoney(afterTaxPnl, localCurr)}`;
      afterTaxEl.className = afterTaxPnl >= 0 ? 'pnl-pos' : 'pnl-neg';
    }
  };

  fxShockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      fxShockPct = parseFloat(btn.dataset.fxShock || '0') || 0;
      fxShockBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderEquities();
    });
  });

  orderSideBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      orderSide = btn.dataset.orderSide || 'buy';
      orderSideBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateOrderTicketPreview();
    });
  });

  orderTicker?.addEventListener('change', updateOrderTicketPreview);
  orderQty?.addEventListener('input', updateOrderTicketPreview);

  equitiesTbody.addEventListener('click', (e) => {
    const row = e.target.closest('[data-pick-ticker]');
    if (!row || !orderTicker) return;
    const sym = row.dataset.pickTicker;
    const info = activeMarketUniverse[sym] || allStocksCatalog[sym];
    if (!sym || !info) return;
    if (!activeMarketUniverse[sym]) {
      activeMarketUniverse[sym] = info;
      orderTicker.innerHTML += `<option value="${escapeHtml(sym)}">${escapeHtml(sym)} · ${escapeHtml(info.name)} (${escapeHtml(info.market)} · ${escapeHtml(info.currency)})</option>`;
    }
    orderTicker.value = sym;
    updateOrderTicketPreview();
  });

  orderForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = getM().equities;
    const regime = getRegime();
    const sym = orderTicker?.value;
    const info = activeMarketUniverse[sym];
    const qty = Math.max(1, parseInt(orderQty?.value || '0', 10) || 0);
    if (!info || qty <= 0) return;

    const existing = holdings.find((h) => h.ticker === sym);

    if (orderSide === 'buy') {
      if (existing) {
        const newQty = existing.qty + qty;
        existing.avgPrice = (existing.qty * existing.avgPrice + qty * info.price) / newQty;
        existing.qty = newQty;
      } else {
        holdings.unshift({ ticker: sym, qty, avgPrice: info.price });
      }
      saveAll();
      renderEquities();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: {
            msg: `BUY ${qty} ${sym} @ ${fmtMoney(info.price, info.currency)} (${info.market} · ${regime ? regime.equities.settlementCycle : 'T+2'})${info.carf ? ' [CARF/DAC8 Logged]' : ''}`,
            norm: info.carf ? 'OECD CARF · MiCA · CRS 2.0' : (regime ? regime.equities.suitabilityNorm : 'Suitability')
          }
        })
      );
      showToast(m.toastOrderBuy);
    } else {
      if (!existing || existing.qty < qty) {
        showToast(m.toastSellError);
        return;
      }
      existing.qty -= qty;
      if (existing.qty === 0) holdings = holdings.filter((h) => h.ticker !== sym);
      saveAll();
      renderEquities();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: {
            msg: `SELL ${qty} ${sym} @ ${fmtMoney(info.price, info.currency)} (${info.market} · ${regime ? regime.equities.settlementCycle : 'T+2'})`,
            norm: regime ? `${regime.securitiesRegulator} Clearing` : 'Clearing'
          }
        })
      );
      showToast(m.toastOrderSell);
    }
  });

  btnCreditDividends?.addEventListener('click', () => {
    const m = getM().equities;
    const regime = getRegime();
    const code = regime ? regime.code : 'BR';
    const localCurr = regime ? regime.country.currency : 'USD';
    if (dividendsCreditedForCountry[code]) {
      showToast(m.toastDivCredited);
      return;
    }
    const divs = getUpcomingDividends();
    const totalLocal = divs.reduce((acc, d) => acc + convert(d.net, d.currency, localCurr), 0);

    if (totalLocal > 0) {
      dividendsCreditedForCountry[code] = true;
      document.dispatchEvent(
        new CustomEvent('valmont:treasurycredit', {
          detail: {
            client: `${regime ? regime.equities.exchange : 'Global'} Clearing · Dividends`,
            taxId: regime ? regime.taxId.example : 'CLEARING-01',
            jurisdiction: code,
            desc: `Net Dividends (${divs.map((d) => d.ticker).join(', ')}) · WHT applied`,
            method: 'pix',
            currency: localCurr,
            amount: Number(totalLocal.toFixed(2)),
            norm: regime ? `${regime.securitiesRegulator} · WHT` : 'Dividends'
          }
        })
      );
      showToast(m.toastDivCredited);
    }
  });

  /* ==========================================================================
     BOOT & LANGUAGE / COUNTRY SYNC
     ========================================================================== */
  const renderAllModules = (countryChanged = false) => {
    syncCreditFormForCountry(countryChanged);
    syncTermOptionsForFacility();
    renderCreditSimulation();
    renderCreditKpisAndLedger();
    populateTickerSelect(countryChanged);
    updateEquitiesContextCopy();
    renderBenchmarkChart();
    renderEquities();
    updateOrderTicketPreview();
  };

  document.addEventListener('valmont:langchange', () => renderAllModules(false));
  document.addEventListener('valmont:countrychange', () => renderAllModules(true));
  document.addEventListener('valmont:fxupdated', () => renderAllModules(false));
  document.addEventListener('valmont:resetdemo', () => {
    consigContracts = DEFAULT_CONTRACTS.map((item) => ({ ...item }));
    holdings = DEFAULT_HOLDINGS.map((item) => ({ ...item }));
    dividendsCreditedForCountry = {};
    saveAll();
    renderAllModules(true);
  });

  indexAllCatalogStocks();
  const secBoot = getSec();
  consigContracts = loadList(CONSIG_KEY, DEFAULT_CONTRACTS, secBoot?.sanitizeStoredContracts);
  holdings = loadList(EQUITIES_KEY, DEFAULT_HOLDINGS, secBoot?.sanitizeStoredHoldings);
  renderAllModules(true);
})();
