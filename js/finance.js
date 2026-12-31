/**
 * VALMONT PRIVATE — Financial System, Receivables & Global Compliance Engine
 * Compliant architecture modeling FATF/COAF AML/KYC screening, ISO 20022
 * EndToEndId messaging, BACEN/MiFID II cost & FX tax (IOF) transparency,
 * PSD2 Strong Customer Authentication (SCA), DORA/Basel III audit logging,
 * CRS/FATCA tax residency tracking, printable receipts, and CSV export.
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'valmont_treasury_v2';
  const AUDIT_KEY = 'valmont_audit_v1';
  const FX_TO_BRL = { BRL: 1, USD: 5.45, EUR: 5.95 };
  const EDD_THRESHOLD_BRL = 50000;

  const METHOD_RULES = {
    pix: { pct: 0.0025, fixedBRL: 0, settlement: 'D+0 (24/7)', fxTaxPct: 0 },
    card: { pct: 0.0219, fixedBRL: 0, settlement: 'D+2 (PCI 4.0)', fxTaxPct: 0 },
    boleto: { pct: 0, fixedBRL: 3.9, settlement: 'D+1 (CIP)', fxTaxPct: 0 },
    swift: { pct: 0.0065, fixedBRL: 0, settlement: 'D+1 ISO 20022', fxTaxPct: 0.0038 },
    recurring: { pct: 0.008, fixedBRL: 0, settlement: 'D+1 Auto', fxTaxPct: 0 },
    escrow: { pct: 0.0035, fixedBRL: 0, settlement: 'Escrow Custody', fxTaxPct: 0 }
  };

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
      currency: 'USD',
      amount: 42000,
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
      isoId: 'E2E-BR-VLM20270115-8413',
      client: 'Vanguardia Real Estate Partners',
      taxId: '31.908.220/0001-14',
      jurisdiction: 'BR',
      desc: 'Conta Escrow · Fechamento Aquisição Faria Lima',
      method: 'escrow',
      currency: 'BRL',
      amount: 320000,
      dueDate: '2027-01-15',
      status: 'processing'
    },
    {
      id: 'VLM-2026-8414',
      isoId: 'E2E-BR-VLM20261222-8414',
      client: 'Família Monteiro de Barros',
      taxId: '24.615.889/0001-05',
      jurisdiction: 'BR',
      desc: 'Multi-Family Office · Honorário Mensal',
      method: 'recurring',
      currency: 'BRL',
      amount: 44000,
      dueDate: '2026-12-22',
      status: 'paid'
    },
    {
      id: 'VLM-2026-8415',
      isoId: 'E2E-EU-VLM20270105-8415',
      client: 'Aurelia Ventures Europe',
      taxId: 'LU-29481022',
      jurisdiction: 'EU',
      desc: 'Advisory Executivo · Inteligência de Mercado',
      method: 'card',
      currency: 'EUR',
      amount: 14500,
      dueDate: '2027-01-05',
      status: 'pending'
    },
    {
      id: 'VLM-2026-8416',
      isoId: 'E2E-US-VLM20261227-8416',
      client: 'Sterling Capital Partners LLC',
      taxId: 'EIN 98-7412055',
      jurisdiction: 'US',
      desc: 'Consultoria de Estrutura de Capital',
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
      msg: 'VLM-2026-8416 · Sterling Capital Partners LLC · SWIFT settled (FATCA/ISO 20022)',
      norm: 'ISO 20022 · FATCA'
    },
    {
      time: '2026-12-22 10:05 UTC',
      msg: 'VLM-2026-8413 · Vanguardia Real Estate · Flagged for EDD Escrow Compliance review',
      norm: 'FATF · COAF'
    },
    {
      time: '2026-12-18 16:42 UTC',
      msg: 'VLM-2026-8411 · Montclair Family Trust · FX IOF & CRS residency verified',
      norm: 'Lei 14.286 · CRS'
    }
  ];

  const HISTORICAL_BASELINE_BRL = [480000, 535000, 510000, 620000, 695000];

  /* ==========================================================================
     STATE & DOM REFERENCES
     ========================================================================== */
  let records = [];
  let auditLog = [];
  let displayCurrency = 'BRL';
  let activeCheckoutId = null;
  let activeRegionFilter = 'all';
  let toastTimer = null;

  const getLang = () => {
    const htmlLang = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
    return ['pt', 'en', 'es'].includes(htmlLang) ? htmlLang : 'pt';
  };

  const getP = () => {
    const dict = window.VALMONT_I18N || {};
    const lang = getLang();
    return (dict[lang] && dict[lang].platform) || (dict.pt && dict.pt.platform);
  };

  const getC = () => {
    const dict = window.VALMONT_I18N || {};
    const lang = getLang();
    return (dict[lang] && dict[lang].compliance) || (dict.pt && dict.pt.compliance);
  };

  const getLocale = () => ({ pt: 'pt-BR', en: 'en-US', es: 'es-ES' }[getLang()] || 'pt-BR');

  // Dashboard elements
  const currencyBtns = document.querySelectorAll('.currency-switch__btn[data-currency]');
  const btnNewCharge = document.getElementById('btn-new-charge');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const btnResetDemo = document.getElementById('btn-reset-demo');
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

  // Compliance section elements
  const complianceGrid = document.getElementById('compliance-grid');
  const regionFilterBtns = document.querySelectorAll('[data-region-filter]');

  // Charge modal elements
  const chargeModal = document.getElementById('charge-modal');
  const chargeCloseTriggers = document.querySelectorAll('[data-close-charge]');
  const newChargeForm = document.getElementById('new-charge-form');
  const chargeClient = document.getElementById('charge-client');
  const chargeDesc = document.getElementById('charge-desc');
  const chargeTaxId = document.getElementById('charge-taxid');
  const chargeJurisdiction = document.getElementById('charge-jurisdiction');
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

  // Checkout modal elements
  const checkoutModal = document.getElementById('checkout-modal');
  const checkoutCloseTriggers = document.querySelectorAll('[data-close-checkout]');
  const checkoutEyebrow = document.getElementById('checkout-eyebrow');
  const checkoutBody = document.getElementById('checkout-modal-body');
  const toastEl = document.getElementById('treasury-toast');

  if (!ledgerTbody) return;

  /* ==========================================================================
     STORAGE, COMPLIANCE SCREENING & FINANCIAL CALCULATIONS
     ========================================================================== */
  const loadRecords = () => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return DEFAULT_RECORDS.map((r) => ({ ...r }));
  };

  const loadAudit = () => {
    try {
      const saved = window.localStorage.getItem(AUDIT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Ignore storage errors
    }
    return DEFAULT_AUDIT.map((a) => ({ ...a }));
  };

  const saveState = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      window.localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLog.slice(0, 30)));
    } catch (_) {
      // Ignore storage errors
    }
  };

  const pushAudit = (msg, norm) => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
    auditLog.unshift({ time: stamp, msg, norm });
    auditLog = auditLog.slice(0, 30);
    saveState();
    renderAuditLog();
  };

  const toBRL = (amount, currency) => amount * (FX_TO_BRL[currency] || 1);
  const fromBRL = (brlAmount, targetCurrency) => brlAmount / (FX_TO_BRL[targetCurrency] || 1);

  const calcFee = (amount, currency, method) => {
    const rule = METHOD_RULES[method] || METHOD_RULES.pix;
    const pctFee = amount * rule.pct;
    const fixedInCurrency = rule.fixedBRL ? fromBRL(rule.fixedBRL, currency) : 0;
    return Math.min(amount, pctFee + fixedInCurrency);
  };

  // Cross-border FX Tax / IOF estimate (Brazilian Law 14.286/2021)
  const calcFxTax = (amount, currency, method, jurisdiction = 'BR') => {
    const rule = METHOD_RULES[method] || METHOD_RULES.pix;
    const isCrossBorder = method === 'swift' || currency !== 'BRL' || jurisdiction !== 'BR';
    if (!isCrossBorder) return 0;
    const rate = rule.fxTaxPct > 0 ? rule.fxTaxPct : 0.0038;
    return amount * rate;
  };

  const calcNet = (record) => {
    const fee = calcFee(record.amount, record.currency, record.method);
    const fxTax = calcFxTax(record.amount, record.currency, record.method, record.jurisdiction);
    return Math.max(0, record.amount - fee - fxTax);
  };

  // FATF / COAF Risk-Based AML Classification
  const isEddRequired = (record) => {
    const brlValue = toBRL(record.amount, record.currency);
    return brlValue >= EDD_THRESHOLD_BRL || record.method === 'escrow' || record.method === 'swift';
  };

  const formatMoney = (amount, currency = displayCurrency) => {
    try {
      return new Intl.NumberFormat(getLocale(), {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
    } catch (_) {
      return `${currency} ${amount.toFixed(2)}`;
    }
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return '—';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat(getLocale(), { day: '2-digit', month: 'short', year: 'numeric' }).format(dt);
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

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
     RENDERING: KPIS, CHARTS, LEDGER, AUDIT TRAIL & COMPLIANCE GRID
     ========================================================================== */
  const renderKpis = () => {
    const settledBRL = records
      .filter((r) => r.status === 'paid')
      .reduce((acc, r) => acc + toBRL(calcNet(r), r.currency), 0);

    const pendingBRL = records
      .filter((r) => r.status !== 'paid')
      .reduce((acc, r) => acc + toBRL(calcNet(r), r.currency), 0);

    const reserveBRL = 1250000;
    const totalConsolidatedBRL = reserveBRL + settledBRL;
    const totalBilledBRL = settledBRL + pendingBRL;
    const rate = totalBilledBRL > 0 ? Math.round((settledBRL / totalBilledBRL) * 100) : 0;

    if (kpiBalance) kpiBalance.textContent = formatMoney(fromBRL(totalConsolidatedBRL, displayCurrency));
    if (kpiReceived) kpiReceived.textContent = formatMoney(fromBRL(settledBRL, displayCurrency));
    if (kpiPending) kpiPending.textContent = formatMoney(fromBRL(pendingBRL, displayCurrency));
    if (kpiRate) kpiRate.textContent = `${rate}%`;
  };

  const renderCashflowChart = () => {
    if (!cashflowChart) return;
    const currentMonthBRL = records.reduce((acc, r) => acc + toBRL(calcNet(r), r.currency), 0);
    const seriesBRL = [...HISTORICAL_BASELINE_BRL, Math.max(currentMonthBRL, 180000)];
    const series = seriesBRL.map((v) => fromBRL(v, displayCurrency));

    const monthLabels = {
      pt: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez/Atual'],
      en: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec/Now'],
      es: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic/Actual']
    }[getLang()];

    const W = 640;
    const H = 220;
    const padL = 24;
    const padR = 24;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(...series) * 1.15;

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

    const shortMoney = (v) => {
      const sym = displayCurrency === 'BRL' ? 'R$' : displayCurrency === 'USD' ? '$' : '€';
      if (v >= 1000000) return `${sym}${(v / 1000000).toFixed(2)}M`;
      return `${sym}${Math.round(v / 1000)}k`;
    };

    const pointsMarkup = coords
      .map(
        (p, idx) => `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${idx === coords.length - 1 ? 5 : 3.5}" fill="#05070B" stroke="#DFC48E" stroke-width="1.8"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" fill="${idx === coords.length - 1 ? '#DFC48E' : '#B4BCC9'}" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${shortMoney(p.val)}</text>
          <text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#7F899B" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif">${p.label}</text>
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
    const p = getP();
    const totals = {};
    let grandTotal = 0;

    records.forEach((r) => {
      const val = toBRL(r.amount, r.currency);
      totals[r.method] = (totals[r.method] || 0) + val;
      grandTotal += val;
    });

    const sorted = Object.keys(METHOD_RULES)
      .map((key) => ({
        key,
        name: (p.methods[key] && p.methods[key].name) || key,
        brl: totals[key] || 0,
        pct: grandTotal > 0 ? Math.round(((totals[key] || 0) / grandTotal) * 100) : 0
      }))
      .sort((a, b) => b.brl - a.brl);

    mixBars.innerHTML = sorted
      .map(
        (item) => `
        <div class="mix-row">
          <div class="mix-row__meta">
            <span>${escapeHtml(item.name)}</span>
            <strong>${item.pct}% · ${formatMoney(fromBRL(item.brl, displayCurrency))}</strong>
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
        (r.isoId || '').toLowerCase().includes(query);
      return matchStatus && matchMethod && matchQuery;
    });
  };

  const renderLedger = () => {
    const p = getP();
    const c = getC();
    const filtered = getFilteredRecords();

    if (!filtered.length) {
      ledgerTbody.innerHTML = `<tr><td colspan="7" class="ledger-empty">${escapeHtml(p.dashboard.ledger.empty)}</td></tr>`;
      return;
    }

    const L = p.dashboard.ledger;
    ledgerTbody.innerHTML = filtered
      .map((r) => {
        const methodName = (p.methods[r.method] && p.methods[r.method].name) || r.method;
        const statusLabel = p.dashboard.status[r.status] || r.status;
        const netOrig = calcNet(r);
        const displayNet = fromBRL(toBRL(netOrig, r.currency), displayCurrency);
        const showOrigNote = r.currency !== displayCurrency;
        const edd = isEddRequired(r);
        const amlLabel = edd ? c.treasuryExtras.amlEdd : c.treasuryExtras.amlLow;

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
    if (!auditLog.length) {
      auditListEl.innerHTML = `<li class="audit-item"><span class="audit-item__time">—</span><span class="audit-item__msg">${escapeHtml(c.treasuryExtras.auditEmpty)}</span><span class="audit-item__norm">DORA</span></li>`;
      return;
    }
    auditListEl.innerHTML = auditLog
      .slice(0, 8)
      .map(
        (entry) => `
        <li class="audit-item">
          <span class="audit-item__time">${escapeHtml(entry.time)}</span>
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
    renderKpis();
    renderCashflowChart();
    renderMixBars();
    renderLedger();
    renderAuditLog();
    renderComplianceGrid();
    updateFeePreview();
    if (checkoutModal?.classList.contains('is-open') && activeCheckoutId) {
      openCheckoutModal(activeCheckoutId, false);
    }
  };

  /* ==========================================================================
     MODAL HELPERS: NEW CHARGE & PRIVATE CHECKOUT (WITH SCA)
     ========================================================================== */
  const lockBodyIfNeeded = () => {
    const anyOpen =
      chargeModal?.classList.contains('is-open') ||
      checkoutModal?.classList.contains('is-open') ||
      document.getElementById('executive-modal')?.classList.contains('is-open') ||
      document.getElementById('mobile-drawer')?.classList.contains('is-open');
    document.body.classList.toggle('is-locked', Boolean(anyOpen));
  };

  const setDefaultDueDate = () => {
    if (!chargeDue) return;
    const dt = new Date();
    dt.setDate(dt.getDate() + 5);
    chargeDue.value = dt.toISOString().slice(0, 10);
  };

  const updateFeePreview = () => {
    const amount = parseFloat(chargeAmount?.value || '0') || 0;
    const currency = chargeCurrency?.value || 'BRL';
    const method = chargeMethod?.value || 'pix';
    const jurisdiction = chargeJurisdiction?.value || 'BR';
    const fee = amount > 0 ? calcFee(amount, currency, method) : 0;
    const fxTax = amount > 0 ? calcFxTax(amount, currency, method, jurisdiction) : 0;
    const net = Math.max(0, amount - fee - fxTax);
    const rule = METHOD_RULES[method] || METHOD_RULES.pix;

    if (previewGross) previewGross.textContent = formatMoney(amount, currency);
    if (previewFee) previewFee.textContent = formatMoney(fee, currency);
    if (previewTax) previewTax.textContent = formatMoney(fxTax, currency);
    if (previewSettlement) previewSettlement.textContent = rule.settlement;
    if (previewNet) previewNet.textContent = formatMoney(net, currency);
  };

  const openChargeModal = (preselectedMethod) => {
    if (!chargeModal) return;
    if (preselectedMethod && chargeMethod) {
      chargeMethod.value = preselectedMethod;
      if (preselectedMethod === 'swift') {
        if (chargeCurrency) chargeCurrency.value = 'USD';
        if (chargeJurisdiction) chargeJurisdiction.value = 'CH';
      }
    }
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
    chargeModal.classList.remove('is-open');
    chargeModal.setAttribute('aria-hidden', 'true');
    lockBodyIfNeeded();
  };

  /* Deterministic Visual QR Code SVG & Barcode SVG generators */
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
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    const rects = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let dark = false;
        if (isFinder(r, c)) {
          dark = finderDark(r, c);
        } else {
          const bit = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 28;
          dark = bit % 2 === 0;
        }
        if (dark) {
          rects.push(`<rect x="${c + 1}" y="${r + 1}" width="1" height="1" fill="#05070B"/>`);
        }
      }
    }
    return `<svg viewBox="0 0 ${size + 2} ${size + 2}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PIX QR Code"><rect width="${size + 2}" height="${size + 2}" fill="#FFFFFF"/>${rects.join('')}</svg>`;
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
    return `<svg viewBox="0 0 ${Math.max(x + 8, 320)} 58" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Barcode">${bars.join('')}</svg>`;
  };

  const buildPaymentRailHtml = (r, p) => {
    const c = p.checkoutModal;
    const cleanRef = r.id.replace(/[^A-Z0-9]/g, '');

    if (r.method === 'pix') {
      const emv = `00020126580014BR.GOV.BCB.PIX0136valmont-treasury-${cleanRef.toLowerCase()}52040000530398654${String(r.amount.toFixed(2)).length.toString().padStart(2, '0')}${r.amount.toFixed(2)}5802BR5915VALMONT PRIVATE6009SAO PAULO62070503***6304E9A2`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(c.pixTitle)}</h4>
          <p class="checkout-rail__note">${escapeHtml(c.pixNote)}</p>
          <div class="pix-layout">
            <div class="qr-frame">${generateQrSvg(emv)}</div>
            <div>
              <div class="payload-box" id="copy-target">${escapeHtml(emv)}</div>
              <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
            </div>
          </div>
        </div>`;
    }

    if (r.method === 'boleto') {
      const digits = `34191.79001 01043.510047 91020.150008 4 9942${String(Math.round(r.amount * 100)).padStart(10, '0')}`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(c.boletoTitle)}</h4>
          <p class="checkout-rail__note">${escapeHtml(c.boletoNote)}</p>
          <div class="barcode-frame">${generateBarcodeSvg(digits)}</div>
          <div class="payload-box" id="copy-target">${escapeHtml(digits)}</div>
          <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
        </div>`;
    }

    if (r.method === 'card') {
      const link = `https://pay.valmontcapital.com.br/private/${cleanRef.toLowerCase()}?currency=${r.currency}&sca=3ds2`;
      const x3 = formatMoney(r.amount / 3, r.currency);
      const x6 = formatMoney(r.amount / 6, r.currency);
      const x12 = formatMoney(r.amount / 12, r.currency);
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(c.cardTitle)}</h4>
          <p class="checkout-rail__note">${escapeHtml(c.cardNote)}</p>
          <div class="payload-box" id="copy-target">${escapeHtml(link)}</div>
          <p class="checkout-rail__note" style="margin-bottom:1rem;"><strong>${escapeHtml(c.cardInstallments)}:</strong> 1x ${formatMoney(r.amount, r.currency)} · 3x ${x3} · 6x ${x6} · 12x ${x12}</p>
          <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
        </div>`;
    }

    if (r.method === 'swift') {
      const swiftCopy = `Beneficiary: Valmont Private Partners AG | IBAN: CH93 0076 2011 6238 5295 7 | BIC/SWIFT: VLMTSZCHXXX | ISO20022 E2E: ${r.isoId} | Amount: ${r.currency} ${r.amount.toFixed(2)}`;
      return `
        <div class="checkout-rail">
          <h4 class="checkout-rail__title">${escapeHtml(c.swiftTitle)}</h4>
          <p class="checkout-rail__note">${escapeHtml(c.swiftNote)}</p>
          <div class="swift-grid">
            <div class="swift-cell"><span>Beneficiary</span><strong>Valmont Private Partners AG</strong></div>
            <div class="swift-cell"><span>BIC / SWIFT</span><strong>VLMTSZCHXXX</strong></div>
            <div class="swift-cell"><span>IBAN (Zurich)</span><strong>CH93 0076 2011 6238 5295 7</strong></div>
            <div class="swift-cell"><span>ISO 20022 EndToEndId</span><strong>${escapeHtml(r.isoId || r.id)}</strong></div>
          </div>
          <div class="payload-box" id="copy-target" style="display:none">${escapeHtml(swiftCopy)}</div>
          <button type="button" class="btn btn--outline-light btn--compact" data-copy-payload>${escapeHtml(c.copyBtn)}</button>
        </div>`;
    }

    const isEscrow = r.method === 'escrow';
    const mandateCode = `${isEscrow ? 'ESCROW-TRUST' : 'MANDATE-AUTO'}-${cleanRef} · ${r.isoId || r.id}`;
    return `
      <div class="checkout-rail">
        <h4 class="checkout-rail__title">${escapeHtml(isEscrow ? c.escrowTitle : c.recurringTitle)}</h4>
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
    activeCheckoutId = id;

    const fee = calcFee(r.amount, r.currency, r.method);
    const fxTax = calcFxTax(r.amount, r.currency, r.method, r.jurisdiction);
    const net = calcNet(r);
    const methodName = (p.methods[r.method] && p.methods[r.method].name) || r.method;
    const edd = isEddRequired(r);

    checkoutEyebrow.textContent = r.status === 'paid' ? cm.eyebrowPaid : cm.eyebrowOpen;
    checkoutBody.innerHTML = `
      <h3 class="modal__title" id="checkout-modal-title">${escapeHtml(r.client)}</h3>
      <p class="modal__prose" style="margin-top:-0.4rem;">${escapeHtml(r.desc)} · <strong>${escapeHtml(r.taxId || 'KYC')}</strong> (${escapeHtml(r.jurisdiction || 'BR')})</p>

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
        <div class="checkout-summary__cell"><span>${escapeHtml(comp.amlLabel)}</span><strong style="color:${edd ? 'var(--gold-light)' : '#9DD6B2'}">${escapeHtml(edd ? comp.amlEdd : comp.amlLow)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.methodLabel)}</span><strong>${escapeHtml(methodName)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.grossLabel)}</span><strong>${formatMoney(r.amount, r.currency)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.feeLabel)} + ${escapeHtml(comp.summaryTax)}</span><strong>${formatMoney(fee + fxTax, r.currency)}</strong></div>
        <div class="checkout-summary__cell"><span>${escapeHtml(cm.netLabel)}</span><strong style="color:var(--gold-light)">${formatMoney(net, r.currency)}</strong></div>
      </div>

      ${buildPaymentRailHtml(r, p)}

      ${
        r.status !== 'paid'
          ? `<div class="sca-box">
              <span class="sca-box__title">${escapeHtml(comp.scaTitle)}</span>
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
    const fee = calcFee(r.amount, r.currency, r.method);
    const fxTax = calcFxTax(r.amount, r.currency, r.method, r.jurisdiction);
    const net = calcNet(r);
    const methodName = (p.methods[r.method] && p.methods[r.method].name) || r.method;
    const statusLabel = p.dashboard.status[r.status] || r.status;

    const win = window.open('', '_blank', 'width=760,height=680');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Valmont Private · ${escapeHtml(r.id)}</title>
      <style>
        body{font-family:Georgia,serif;color:#0D1320;padding:48px;max-width:680px;margin:auto;line-height:1.6}
        .head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #C5A467;padding-bottom:18px;margin-bottom:28px}
        .brand{letter-spacing:0.22em;font-size:20px;font-weight:600}
        .sub{font-family:sans-serif;font-size:11px;letter-spacing:0.2em;color:#96773E;text-transform:uppercase}
        table{width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13.5px;margin:24px 0}
        td{padding:10px 0;border-bottom:1px solid #E5E2DC}
        td:last-child{text-align:right;font-weight:600}
        .foot{margin-top:32px;font-family:sans-serif;font-size:11px;color:#6B7280}
      </style></head><body>
      <div class="head"><div><div class="brand">VALMONT PRIVATE</div><div class="sub">Treasury &amp; Regulatory Compliance</div></div><div class="sub">${escapeHtml(statusLabel)}</div></div>
      <h2 style="margin:0 0 6px">${escapeHtml(r.client)}</h2>
      <p style="margin:0;color:#525B6B;font-family:sans-serif;font-size:13.5px">${escapeHtml(r.desc)} · Tax ID: ${escapeHtml(r.taxId || 'N/A')} (${escapeHtml(r.jurisdiction || 'BR')})</p>
      <table>
        <tr><td>${escapeHtml(cm.refLabel)}</td><td>${escapeHtml(r.id)}</td></tr>
        <tr><td>${escapeHtml(comp.isoLabel)}</td><td>${escapeHtml(r.isoId || r.id)}</td></tr>
        <tr><td>${escapeHtml(cm.methodLabel)}</td><td>${escapeHtml(methodName)}</td></tr>
        <tr><td>${escapeHtml(cm.dueLabel)}</td><td>${escapeHtml(formatDate(r.dueDate))}</td></tr>
        <tr><td>${escapeHtml(cm.grossLabel)}</td><td>${formatMoney(r.amount, r.currency)}</td></tr>
        <tr><td>${escapeHtml(cm.feeLabel)}</td><td>${formatMoney(fee, r.currency)}</td></tr>
        <tr><td>${escapeHtml(comp.summaryTax)}</td><td>${formatMoney(fxTax, r.currency)}</td></tr>
        <tr><td><strong>${escapeHtml(cm.netLabel)}</strong></td><td><strong>${formatMoney(net, r.currency)}</strong></td></tr>
      </table>
      <p class="foot">ISO 20022 · FATF/COAF AML-KYC · PSD2 SCA · LGPD/GDPR · Valmont Private Partners</p>
      <script>window.onload=function(){window.print();};</script></body></html>`);
    win.document.close();
  };

  const exportCsv = () => {
    const p = getP();
    const filtered = getFilteredRecords();
    const header = [
      'Reference',
      'ISO20022_EndToEndId',
      'Client',
      'TaxID_KYC',
      'Jurisdiction_CRS_FATCA',
      'AML_Screening',
      'Description',
      'Method',
      'Currency',
      'Gross',
      'Fee',
      'FX_Tax_IOF',
      'Net',
      'DueDate',
      'Status'
    ];
    const rows = filtered.map((r) => {
      const fee = calcFee(r.amount, r.currency, r.method);
      const fxTax = calcFxTax(r.amount, r.currency, r.method, r.jurisdiction);
      const net = calcNet(r);
      return [
        r.id,
        r.isoId || r.id,
        r.client,
        r.taxId || '',
        r.jurisdiction || 'BR',
        isEddRequired(r) ? 'EDD_REVIEW' : 'STANDARD_KYC',
        r.desc,
        r.method,
        r.currency,
        r.amount.toFixed(2),
        fee.toFixed(2),
        fxTax.toFixed(2),
        net.toFixed(2),
        r.dueDate,
        r.status
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `valmont-treasury-compliance-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    pushAudit(`Exported regulatory ledger CSV (${filtered.length} entries)`, 'CRS · MiFID II');
    showToast(p.toast.exported);
  };

  const settleRecord = (id) => {
    const target = records.find((r) => r.id === id);
    if (!target) return;
    target.status = 'paid';
    saveState();
    pushAudit(`${target.id} · ${target.client} · Settled via SCA (${target.method.toUpperCase()})`, 'PSD2 SCA · DORA');
    renderAll();
    showToast(getP().toast.settled);
  };

  /* ==========================================================================
     EVENT LISTENERS
     ========================================================================== */
  currencyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      displayCurrency = btn.dataset.currency || 'BRL';
      currencyBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderAll();
    });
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
    card.addEventListener('click', () => {
      openChargeModal(card.dataset.quickMethod);
    });
  });

  btnNewCharge?.addEventListener('click', () => openChargeModal());
  btnExportCsv?.addEventListener('click', exportCsv);
  btnResetDemo?.addEventListener('click', () => {
    records = DEFAULT_RECORDS.map((r) => ({ ...r }));
    auditLog = DEFAULT_AUDIT.map((a) => ({ ...a }));
    saveState();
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

  [chargeAmount, chargeCurrency, chargeMethod, chargeJurisdiction].forEach((el) => {
    el?.addEventListener('input', updateFeePreview);
    el?.addEventListener('change', updateFeePreview);
  });

  newChargeForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const p = getP();
    const client = (chargeClient?.value || '').trim();
    const desc = (chargeDesc?.value || '').trim();
    const taxId = (chargeTaxId?.value || '').trim();
    const jurisdiction = chargeJurisdiction?.value || 'BR';
    const amount = parseFloat(chargeAmount?.value || '0');
    const currency = chargeCurrency?.value || 'BRL';
    const method = chargeMethod?.value || 'pix';
    const dueDate = chargeDue?.value || new Date().toISOString().slice(0, 10);

    if (client.length < 2 || desc.length < 2 || taxId.length < 5 || !Number.isFinite(amount) || amount <= 0) {
      if (chargeFormError) chargeFormError.textContent = p.chargeModal.validationError;
      return;
    }

    const seq = Math.floor(8500 + Math.random() * 1400);
    const compactDate = dueDate.replace(/-/g, '');
    const id = `VLM-${new Date().getFullYear()}-${seq}`;
    const newRecord = {
      id,
      isoId: `E2E-${jurisdiction}-VLM${compactDate}-${seq}`,
      client,
      taxId,
      jurisdiction,
      desc,
      method,
      currency,
      amount,
      dueDate,
      status: method === 'escrow' || toBRL(amount, currency) >= EDD_THRESHOLD_BRL ? 'processing' : 'pending'
    };

    records.unshift(newRecord);
    saveState();
    pushAudit(
      `${id} · ${client} (${jurisdiction}) · Issued ${method.toUpperCase()} (${isEddRequired(newRecord) ? 'EDD' : 'KYC OK'})`,
      isEddRequired(newRecord) ? 'FATF · COAF' : 'ISO 20022 · BACEN'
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
      if (text && navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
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
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (chargeModal?.classList.contains('is-open')) closeChargeModal();
      if (checkoutModal?.classList.contains('is-open')) closeCheckoutModal();
    }
  });

  document.addEventListener('valmont:langchange', () => {
    renderAll();
  });

  // Cross-module integration: Audit events & Dividend credits from Equities/Consignado
  document.addEventListener('valmont:audit', (event) => {
    const d = event.detail || {};
    if (d.msg) pushAudit(d.msg, d.norm || 'DORA Audit');
  });

  document.addEventListener('valmont:treasurycredit', (event) => {
    const d = event.detail || {};
    if (!d.amount || d.amount <= 0) return;
    const seq = Math.floor(9000 + Math.random() * 900);
    const today = new Date().toISOString().slice(0, 10);
    const id = `VLM-${new Date().getFullYear()}-${seq}`;
    records.unshift({
      id,
      isoId: `E2E-${d.jurisdiction || 'BR'}-DIV${today.replace(/-/g, '')}-${seq}`,
      client: d.client || 'B3 Clearing',
      taxId: d.taxId || '09.346.601/0001-25',
      jurisdiction: d.jurisdiction || 'BR',
      desc: d.desc || 'Dividendos & JCP',
      method: d.method || 'pix',
      currency: d.currency || 'BRL',
      amount: d.amount,
      dueDate: today,
      status: 'paid'
    });
    saveState();
    pushAudit(`${id} · ${d.client} · Settled (+${formatMoney(d.amount, d.currency || 'BRL')})`, 'CVM · B3 Dividends');
    renderAll();
  });

  // Boot Treasury OS & Compliance Grid
  records = loadRecords();
  auditLog = loadAudit();
  setDefaultDueDate();
  renderAll();
})();
