/**
 * VALMONT PRIVATE — Payroll Lending (Consignação) & Global Equities Desk Engine
 * Powers Tab 02 (INSS/Dataprev, SIAPE/SOUGOV, eConsignado CLT/FGTS Digital,
 * Lombard Credit, CET/IOF calculator, CMN 5.057 Portability) and Tab 03
 * (B3 & Global Equities Portfolio, Executive Order Ticket with weighted average
 * cost, 12M Benchmark SVG chart vs Ibovespa/CDI/S&P 500, and Dividend credits).
 */

(() => {
  'use strict';

  const CONSIG_KEY = 'valmont_consignado_v1';
  const EQUITIES_KEY = 'valmont_equities_v1';
  const USD_BRL = 5.45;

  /* ==========================================================================
     CONSIGNAÇÃO RULES & DEMO DATA (BACEN / CNPS / CMN 5.057 / eSocial)
     ========================================================================== */
  const CONVENIO_CONFIG = {
    inss: { rateMonth: 0.0166, marginRatio: 0.35, channel: 'Dataprev · Meu INSS', short: 'INSS' },
    siape: { rateMonth: 0.0155, marginRatio: 0.35, channel: 'SIAPE · SOUGOV', short: 'SIAPE' },
    econsignado: { rateMonth: 0.0189, marginRatio: 0.35, channel: 'eSocial · FGTS Digital', short: 'eConsignado CLT' },
    lombard: { rateMonth: 0.0118, marginRatio: 0.6, channel: 'Private Custody LTV', short: 'Lombard Private' }
  };

  const DEFAULT_CONSIG = [
    {
      id: 'CNG-2026-4101',
      client: 'Dr. Marcelo Silveira Ramos',
      convenio: 'siape',
      principal: 95000,
      term: 60,
      rateMonth: 0.0155,
      cetYear: 0.2185,
      installment: 2445.12,
      savings: 14820,
      status: 'averbado'
    },
    {
      id: 'CNG-2026-4102',
      client: 'Helena Vasconcelos Duarte',
      convenio: 'inss',
      principal: 42000,
      term: 72,
      rateMonth: 0.0166,
      cetYear: 0.2348,
      installment: 1003.4,
      savings: 9640,
      status: 'portabilidade'
    },
    {
      id: 'CNG-2026-4103',
      client: 'Carlos Eduardo Mendonça (CLT)',
      convenio: 'econsignado',
      principal: 36000,
      term: 48,
      rateMonth: 0.0189,
      cetYear: 0.2692,
      installment: 1147.85,
      savings: 7150,
      status: 'averbado'
    },
    {
      id: 'CNG-2026-4104',
      client: 'Holding Serra Dourada Ltda.',
      convenio: 'lombard',
      principal: 450000,
      term: 36,
      rateMonth: 0.0118,
      cetYear: 0.1592,
      installment: 15412.6,
      savings: 42300,
      status: 'averbado'
    }
  ];

  /* ==========================================================================
     EQUITIES MARKET UNIVERSE & DEMO PORTFOLIO (B3 + NYSE/NASDAQ)
     ========================================================================== */
  const MARKET_UNIVERSE = {
    ITUB4: { name: 'Itaú Unibanco PN', market: 'B3', currency: 'BRL', price: 36.85, dy: 0.072 },
    VALE3: { name: 'Vale S.A. ON', market: 'B3', currency: 'BRL', price: 61.4, dy: 0.094 },
    PETR4: { name: 'Petrobras PN', market: 'B3', currency: 'BRL', price: 38.9, dy: 0.138 },
    WEGE3: { name: 'WEG S.A. ON', market: 'B3', currency: 'BRL', price: 54.2, dy: 0.016 },
    BOVA11: { name: 'iShares Ibovespa ETF', market: 'B3', currency: 'BRL', price: 128.5, dy: 0.0 },
    AAPL: { name: 'Apple Inc.', market: 'NASDAQ', currency: 'USD', price: 248.4, dy: 0.0045 },
    MSFT: { name: 'Microsoft Corp.', market: 'NASDAQ', currency: 'USD', price: 446.2, dy: 0.0072 },
    NVDA: { name: 'NVIDIA Corp.', market: 'NASDAQ', currency: 'USD', price: 142.8, dy: 0.0003 },
    IVV: { name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.5, dy: 0.0132 },
    SCHD: { name: 'Schwab US Dividend Equity', market: 'NYSE', currency: 'USD', price: 84.1, dy: 0.0365 }
  };

  const DEFAULT_HOLDINGS = [
    { ticker: 'ITUB4', qty: 4500, avgPrice: 31.2 },
    { ticker: 'VALE3', qty: 2400, avgPrice: 58.6 },
    { ticker: 'WEGE3', qty: 2200, avgPrice: 43.5 },
    { ticker: 'PETR4', qty: 3200, avgPrice: 34.1 },
    { ticker: 'IVV', qty: 95, avgPrice: 528.0 },
    { ticker: 'MSFT', qty: 80, avgPrice: 392.5 },
    { ticker: 'SCHD', qty: 420, avgPrice: 77.4 }
  ];

  const DECLARED_DIVIDENDS = [
    { ticker: 'ITUB4', type: 'JCP', payDate: '2027-01-12', perShare: 0.58, currency: 'BRL' },
    { ticker: 'PETR4', type: 'Dividendo', payDate: '2027-01-20', perShare: 1.15, currency: 'BRL' },
    { ticker: 'VALE3', type: 'JCP', payDate: '2027-01-28', perShare: 1.42, currency: 'BRL' },
    { ticker: 'SCHD', type: 'Dividend', payDate: '2027-01-30', perShare: 0.78, currency: 'USD' }
  ];

  /* ==========================================================================
     HELPERS & DOM REFERENCES
     ========================================================================== */
  let consigContracts = [];
  let holdings = [];
  let orderSide = 'buy';
  let dividendsCredited = false;

  const getLang = () => {
    const l = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
    return ['pt', 'en', 'es'].includes(l) ? l : 'pt';
  };

  const getLocale = () => ({ pt: 'pt-BR', en: 'en-US', es: 'es-ES' }[getLang()] || 'pt-BR');

  const getM = () => {
    const d = window.VALMONT_I18N || {};
    const l = getLang();
    return (d[l] && d[l].modules) || (d.pt && d.pt.modules);
  };

  const fmtMoney = (v, currency = 'BRL') => {
    try {
      return new Intl.NumberFormat(getLocale(), {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(v);
    } catch (_) {
      return `${currency} ${v.toFixed(2)}`;
    }
  };

  const fmtPct = (ratio, signed = false) => {
    const pct = (ratio * 100).toFixed(2).replace('.', getLang() === 'en' ? '.' : ',');
    return `${signed && ratio > 0 ? '+' : ''}${pct}%`;
  };

  const escapeHtml = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
    equities: document.getElementById('panel-equities')
  };

  // Consignado elements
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

  // Equities elements
  const orderForm = document.getElementById('equity-order-form');
  const orderSideBtns = document.querySelectorAll('[data-order-side]');
  const orderTicker = document.getElementById('order-ticker');
  const orderQty = document.getElementById('order-qty');
  const orderPriceDisplay = document.getElementById('order-price-display');
  const orderTotalDisplay = document.getElementById('order-total-display');
  const equitiesTbody = document.getElementById('equities-tbody');
  const benchmarkChart = document.getElementById('benchmark-chart');
  const dividendsStrip = document.getElementById('dividends-strip');
  const btnCreditDividends = document.getElementById('btn-credit-dividends');

  if (!consigTbody || !equitiesTbody) return;

  /* ==========================================================================
     PERSISTENCE
     ========================================================================== */
  const loadList = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return fallback.map((item) => ({ ...item }));
  };

  const saveAll = () => {
    try {
      window.localStorage.setItem(CONSIG_KEY, JSON.stringify(consigContracts));
      window.localStorage.setItem(EQUITIES_KEY, JSON.stringify(holdings));
    } catch (_) {
      // Ignore storage errors
    }
  };

  /* ==========================================================================
     TAB NAVIGATION
     ========================================================================== */
  suiteTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.suiteTab;
      suiteTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      Object.entries(suitePanels).forEach(([key, panel]) => {
        if (!panel) return;
        const active = key === target;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    });
  });

  /* ==========================================================================
     MODULE 02: CONSIGNAÇÃO & PORTABILITY MATH (PRICE + IOF + CET BACEN)
     ========================================================================== */
  const calcPmt = (principal, rateMonth, months) => {
    if (rateMonth <= 0) return principal / months;
    return (principal * rateMonth) / (1 - Math.pow(1 + rateMonth, -months));
  };

  const calcIof = (principal, months) => {
    const days = Math.min(months * 30, 365);
    return principal * (0.0038 + 0.000082 * days);
  };

  const simulateConsignado = () => {
    const convKey = consigConvenio?.value || 'inss';
    const cfg = CONVENIO_CONFIG[convKey] || CONVENIO_CONFIG.inss;
    const income = parseFloat(consigIncome?.value || '0') || 0;
    const committed = parseFloat(consigCommitted?.value || '0') || 0;
    const amount = parseFloat(consigAmount?.value || '0') || 0;
    const term = parseInt(consigTerm?.value || '48', 10) || 48;
    const currentRate = (parseFloat(consigCurrentRate?.value || '2.15') || 2.15) / 100;

    const maxMargin = Math.max(0, income * cfg.marginRatio - committed);
    const iof = calcIof(amount, term);
    const financed = amount + iof;
    const installment = calcPmt(financed, cfg.rateMonth, term);

    // Effective monthly rate accounting for IOF to derive annual CET
    const effectiveMonthlyFactor = Math.pow((installment * term) / Math.max(amount, 1), 1 / term) - 1;
    const approxCetMonth = cfg.rateMonth + (iof / Math.max(amount, 1)) / Math.min(term, 18);
    const cetYear = Math.pow(1 + Math.max(approxCetMonth, effectiveMonthlyFactor), 12) - 1;

    const oldInstallment = calcPmt(amount, currentRate, term);
    const portEconomy = Math.max(0, (oldInstallment - installment) * term);
    const marginOk = amount > 0 && installment <= maxMargin;

    return {
      convKey,
      cfg,
      income,
      committed,
      amount,
      term,
      maxMargin,
      iof,
      installment,
      cetYear,
      portEconomy,
      marginOk
    };
  };

  const renderConsigSimulation = () => {
    const m = getM().consignado;
    const sim = simulateConsignado();

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setEl('consig-kpi-margin', fmtMoney(sim.maxMargin, 'BRL'));
    setEl('sim-installment', fmtMoney(sim.installment, 'BRL'));
    setEl('sim-rate', `${fmtPct(sim.cfg.rateMonth)} a.m.`);
    setEl('sim-cet', `${fmtPct(sim.cetYear)} a.a.`);
    setEl('sim-iof', fmtMoney(sim.iof, 'BRL'));
    setEl('sim-port-economy', fmtMoney(sim.portEconomy, 'BRL'));

    const statusEl = document.getElementById('sim-margin-status');
    if (statusEl) {
      statusEl.textContent = sim.marginOk ? m.marginOk : m.marginExceeded;
      statusEl.className = sim.marginOk ? 'pnl-pos' : 'pnl-neg';
    }
  };

  const renderConsigKpisAndLedger = () => {
    const m = getM().consignado;
    const active = consigContracts.filter((c) => c.status !== 'quitado');
    const volume = active.reduce((s, c) => s + c.principal, 0);
    const avgRate = active.length ? active.reduce((s, c) => s + c.rateMonth, 0) / active.length : 0.0155;
    const totalSavings = consigContracts.reduce((s, c) => s + (c.savings || 0), 0);

    const volEl = document.getElementById('consig-kpi-volume');
    const rateEl = document.getElementById('consig-kpi-rate');
    const savEl = document.getElementById('consig-kpi-savings');
    if (volEl) volEl.textContent = fmtMoney(volume, 'BRL');
    if (rateEl) rateEl.textContent = `${fmtPct(avgRate)} a.m.`;
    if (savEl) savEl.textContent = fmtMoney(totalSavings, 'BRL');

    const statusCss = {
      averbado: 'paid',
      portabilidade: 'processing',
      quitado: 'pending'
    };

    consigTbody.innerHTML = consigContracts
      .map((c) => {
        const cfg = CONVENIO_CONFIG[c.convenio] || CONVENIO_CONFIG.inss;
        const statusText = m.status[c.status] || c.status;
        return `
          <tr>
            <td data-label="${escapeHtml(m.colContract)}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(c.client)}</span>
                <span class="ledger-client__ref">${escapeHtml(c.id)}</span>
              </div>
            </td>
            <td data-label="${escapeHtml(m.colConvenio)}">
              <span class="method-pill">${escapeHtml(cfg.short)} · ${escapeHtml(cfg.channel)}</span>
            </td>
            <td data-label="${escapeHtml(m.colInstallment)}">
              <strong>${fmtMoney(c.installment, 'BRL')}</strong> × ${c.term}m
            </td>
            <td data-label="${escapeHtml(m.colCet)}">
              ${fmtPct(c.rateMonth)} a.m. · <span class="iso-code">CET ${fmtPct(c.cetYear)}</span>
            </td>
            <td class="is-num" data-label="${escapeHtml(m.colBalance)}">
              <strong>${fmtMoney(c.status === 'quitado' ? 0 : c.principal, 'BRL')}</strong>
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

  const registerConsignado = (mode) => {
    const m = getM().consignado;
    const sim = simulateConsignado();
    const client = (consigClient?.value || '').trim();

    if (client.length < 3 || sim.amount < 1000 || (!sim.marginOk && mode === 'averbado')) {
      if (consigError) consigError.textContent = m.validationError;
      return;
    }
    if (consigError) consigError.textContent = '';

    const id = `CNG-${new Date().getFullYear()}-${Math.floor(4200 + Math.random() * 5000)}`;
    consigContracts.unshift({
      id,
      client,
      convenio: sim.convKey,
      principal: sim.amount,
      term: sim.term,
      rateMonth: sim.cfg.rateMonth,
      cetYear: sim.cetYear,
      installment: sim.installment,
      savings: sim.portEconomy,
      status: mode
    });

    saveAll();
    if (consigClient) consigClient.value = '';
    renderConsigKpisAndLedger();
    renderConsigSimulation();

    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: {
          msg: `${id} · ${client} · ${sim.cfg.short} (${mode === 'portabilidade' ? 'Portability' : 'Originated'} · CET ${fmtPct(sim.cetYear)})`,
          norm: mode === 'portabilidade' ? 'CMN 5.057 · Open Finance' : 'BACEN · Dataprev/eSocial'
        }
      })
    );
    showToast(mode === 'portabilidade' ? m.toastPortability : m.toastCreated);
  };

  [consigConvenio, consigIncome, consigCommitted, consigAmount, consigTerm, consigCurrentRate].forEach((el) => {
    el?.addEventListener('input', renderConsigSimulation);
    el?.addEventListener('change', renderConsigSimulation);
  });

  consigForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    registerConsignado('averbado');
  });

  btnPortability?.addEventListener('click', () => registerConsignado('portabilidade'));

  consigTbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-settle-consig]');
    if (!btn) return;
    const item = consigContracts.find((c) => c.id === btn.dataset.settleConsig);
    if (!item) return;
    item.status = 'quitado';
    saveAll();
    renderConsigKpisAndLedger();
    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: { msg: `${item.id} · ${item.client} · Early payoff settled`, norm: 'BACEN · CDC' }
      })
    );
    showToast(getM().consignado.toastSettled);
  });

  /* ==========================================================================
     MODULE 03: EQUITIES DESK, BENCHMARK CHART & DIVIDENDS
     ========================================================================== */
  const populateTickerSelect = () => {
    if (!orderTicker) return;
    const current = orderTicker.value || 'ITUB4';
    orderTicker.innerHTML = Object.entries(MARKET_UNIVERSE)
      .map(([sym, info]) => `<option value="${sym}">${sym} · ${info.name} (${info.market})</option>`)
      .join('');
    orderTicker.value = MARKET_UNIVERSE[current] ? current : 'ITUB4';
  };

  const updateOrderTicketPreview = () => {
    const sym = orderTicker?.value || 'ITUB4';
    const info = MARKET_UNIVERSE[sym];
    if (!info) return;
    const qty = Math.max(1, parseInt(orderQty?.value || '1', 10) || 1);
    const gross = qty * info.price;
    const fees = gross * 0.0003; // B3 / exchange emoluments 0.03%
    const total = orderSide === 'buy' ? gross + fees : Math.max(0, gross - fees);

    if (orderPriceDisplay) orderPriceDisplay.value = fmtMoney(info.price, info.currency);
    if (orderTotalDisplay) orderTotalDisplay.textContent = fmtMoney(total, info.currency);
  };

  const renderBenchmarkChart = () => {
    if (!benchmarkChart) return;
    const labels = {
      pt: ['Jan', 'Mar', 'Mai', 'Jul', 'Set', 'Nov', 'Dez'],
      en: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'],
      es: ['Ene', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dic']
    }[getLang()];

    const seriesList = [
      { color: '#DFC48E', width: 2.3, data: [0, 4.1, 7.8, 12.2, 15.6, 19.1, 21.8] }, // Valmont Equities
      { color: '#7FA6E8', width: 1.6, data: [0, 3.2, 6.4, 9.5, 11.8, 14.3, 16.4] },  // S&P 500
      { color: '#9DD6B2', width: 1.5, data: [0, 1.9, 3.8, 5.7, 7.7, 9.6, 11.6] },    // CDI
      { color: '#7F899B', width: 1.4, data: [0, 2.4, 1.2, 4.6, 6.1, 7.8, 9.2] }      // Ibovespa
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
        return `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#7F899B" font-size="10" font-family="Plus Jakarta Sans, sans-serif">${lbl}</text>`;
      })
      .join('');

    benchmarkChart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Equities benchmark comparison">${grids}${paths}${xTicks}</svg>`;
  };

  const renderEquities = () => {
    const m = getM().equities;
    let totalValueBRL = 0;
    let totalCostBRL = 0;
    let annualDividendsBRL = 0;

    const rowsHtml = holdings
      .map((h) => {
        const info = MARKET_UNIVERSE[h.ticker];
        if (!info || h.qty <= 0) return '';
        const fx = info.currency === 'USD' ? USD_BRL : 1;
        const posOrig = h.qty * info.price;
        const costOrig = h.qty * h.avgPrice;
        const pnlOrig = posOrig - costOrig;
        const pnlPct = costOrig > 0 ? pnlOrig / costOrig : 0;

        totalValueBRL += posOrig * fx;
        totalCostBRL += costOrig * fx;
        annualDividendsBRL += posOrig * fx * info.dy;

        return `
          <tr>
            <td data-label="${escapeHtml(m.colAsset)}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(h.ticker)} · ${escapeHtml(info.name)}</span>
                <span class="ledger-client__ref">${escapeHtml(info.market)} · ${escapeHtml(info.currency)}</span>
              </div>
            </td>
            <td class="is-num" data-label="${escapeHtml(m.colQty)}">${h.qty.toLocaleString(getLocale())}</td>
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

    const totalPnlBRL = totalValueBRL - totalCostBRL;
    const totalPnlPct = totalCostBRL > 0 ? totalPnlBRL / totalCostBRL : 0;
    const avgDy = totalValueBRL > 0 ? annualDividendsBRL / totalValueBRL : 0;

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('eq-kpi-value', fmtMoney(totalValueBRL, 'BRL'));
    const pnlEl = document.getElementById('eq-kpi-pnl');
    if (pnlEl) {
      pnlEl.textContent = `${totalPnlBRL >= 0 ? '+' : ''}${fmtMoney(totalPnlBRL, 'BRL')}`;
      pnlEl.className = `kpi-card__value ${totalPnlBRL >= 0 ? 'kpi-card__value--positive' : 'pnl-neg'}`;
    }
    setEl('eq-kpi-pnl-pct', fmtPct(totalPnlPct, true));
    setEl('eq-kpi-divs', fmtMoney(annualDividendsBRL, 'BRL'));
    setEl('eq-kpi-dy', fmtPct(avgDy));

    // Render Upcoming Declared Dividends
    if (dividendsStrip) {
      dividendsStrip.innerHTML = DECLARED_DIVIDENDS.map((d) => {
        const pos = holdings.find((h) => h.ticker === d.ticker);
        const totalPay = (pos ? pos.qty : 0) * d.perShare;
        return `
          <div class="div-card">
            <span class="div-card__ticker">${escapeHtml(d.ticker)} · ${escapeHtml(d.type)}</span>
            <strong class="div-card__amount">${fmtMoney(totalPay, d.currency)}</strong>
            <span class="div-card__meta">${escapeHtml(d.payDate)} · ${fmtMoney(d.perShare, d.currency)}/sh</span>
          </div>`;
      }).join('');
    }
  };

  orderSideBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      orderSide = btn.dataset.orderSide || 'buy';
      orderSideBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateOrderTicketPreview();
    });
  });

  orderTicker?.addEventListener('change', updateOrderTicketPreview);
  orderQty?.addEventListener('input', updateOrderTicketPreview);

  orderForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = getM().equities;
    const sym = orderTicker?.value || 'ITUB4';
    const info = MARKET_UNIVERSE[sym];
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
            msg: `BUY ${qty} ${sym} @ ${fmtMoney(info.price, info.currency)} (${info.market})`,
            norm: 'CVM · MiFID II Suitability'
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
      if (existing.qty === 0) {
        holdings = holdings.filter((h) => h.ticker !== sym);
      }
      saveAll();
      renderEquities();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: {
            msg: `SELL ${qty} ${sym} @ ${fmtMoney(info.price, info.currency)} (${info.market})`,
            norm: 'CVM · B3 Clearing'
          }
        })
      );
      showToast(m.toastOrderSell);
    }
  });

  btnCreditDividends?.addEventListener('click', () => {
    const m = getM().equities;
    if (dividendsCredited) {
      showToast(m.toastDivCredited);
      return;
    }
    const totalBRL = DECLARED_DIVIDENDS.reduce((acc, d) => {
      const pos = holdings.find((h) => h.ticker === d.ticker);
      const amt = (pos ? pos.qty : 0) * d.perShare;
      return acc + amt * (d.currency === 'USD' ? USD_BRL : 1);
    }, 0);

    if (totalBRL > 0) {
      dividendsCredited = true;
      document.dispatchEvent(
        new CustomEvent('valmont:treasurycredit', {
          detail: {
            client: 'B3 / NYSE Clearing · Proventos',
            taxId: '09.346.601/0001-25',
            jurisdiction: 'BR',
            desc: 'Crédito consolidado de Dividendos & JCP (ITUB4, PETR4, VALE3, SCHD)',
            method: 'pix',
            currency: 'BRL',
            amount: Number(totalBRL.toFixed(2))
          }
        })
      );
      showToast(m.toastDivCredited);
    }
  });

  /* ==========================================================================
     BOOT & LANGUAGE SYNC
     ========================================================================== */
  const renderAllModules = () => {
    renderConsigSimulation();
    renderConsigKpisAndLedger();
    renderBenchmarkChart();
    renderEquities();
    updateOrderTicketPreview();
  };

  document.addEventListener('valmont:langchange', renderAllModules);

  consigContracts = loadList(CONSIG_KEY, DEFAULT_CONSIG);
  holdings = loadList(EQUITIES_KEY, DEFAULT_HOLDINGS);
  populateTickerSelect();
  renderAllModules();
})();
