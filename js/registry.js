/**
 * VALMONT PRIVATE — Global Client Registry (KYC / KYB / vLEI) & Financial Services Catalog
 * Tab 04 Module:
 *   - Full CRUD for Individuals (PF), Corporate Entities (PJ), and Family Offices / Trusts
 *   - Live country-specific Tax ID & ISO 17442 LEI (MOD 97-10) validation across 248 jurisdictions
 *   - Automated FATF / OFAC Sanctions & EDD risk classification per client residency
 *   - Financial Services Catalog with ISO 4217 multi-currency pricing, custom service creation,
 *     pause/resume, and 1-click Service Contracting / Billing directly into Tab 01 Treasury OS
 *   - Full DORA Cryptographic Audit Trail integration & strict VALMONT_SECURITY hardening
 */

(() => {
  'use strict';

  const CLIENTS_KEY = 'valmont_clients_v1';
  const SERVICES_KEY = 'valmont_services_v1';
  const MANDATES_KEY = 'valmont_mandates_v1';

  // Country-specific Financial / Advisory Service Tax (VAT / ISS / GST / JCT)
  const SERVICE_TAX_MAP = {
    BR: { label: 'ISS 5%', rate: 0.05 },
    CH: { label: 'MWST 8.1%', rate: 0.081 },
    GB: { label: 'UK VAT 20%', rate: 0.2 },
    DE: { label: 'MwSt 19%', rate: 0.19 },
    FR: { label: 'TVA 20%', rate: 0.2 },
    IT: { label: 'IVA 22%', rate: 0.22 },
    ES: { label: 'IVA 21%', rate: 0.21 },
    PT: { label: 'IVA 23%', rate: 0.23 },
    NL: { label: 'BTW 21%', rate: 0.21 },
    LU: { label: 'TVA 17%', rate: 0.17 },
    JP: { label: 'JCT 10%', rate: 0.1 },
    SG: { label: 'GST 9%', rate: 0.09 },
    AE: { label: 'VAT 5%', rate: 0.05 },
    SA: { label: 'VAT 15%', rate: 0.15 },
    AU: { label: 'GST 10%', rate: 0.1 },
    CA: { label: 'GST 5%', rate: 0.05 },
    IN: { label: 'GST 18%', rate: 0.18 },
    MX: { label: 'IVA 16%', rate: 0.16 },
    US: { label: 'Advisory Exempt 0%', rate: 0 },
    HK: { label: 'No VAT/GST 0%', rate: 0 },
    KY: { label: 'Tax Neutral 0%', rate: 0 },
    BM: { label: 'Tax Neutral 0%', rate: 0 },
    VG: { label: 'Tax Neutral 0%', rate: 0 },
    QA: { label: 'No VAT 0%', rate: 0 }
  };

  const getServiceTaxMeta = (regime) => {
    if (!regime) return { label: '0%', rate: 0 };
    if (SERVICE_TAX_MAP[regime.code]) return SERVICE_TAX_MAP[regime.code];
    if (regime.country.status === 'territory') return { label: 'Hub Exempt 0%', rate: 0 };
    if (regime.country.bloc === 'EU_EURO' || regime.country.bloc === 'EU_NON_EURO') return { label: 'EU VAT 20%', rate: 0.2 };
    return { label: 'Service Tax 10%', rate: 0.1 };
  };

  const DEFAULT_CLIENTS = [
    {
      id: 'CLI-2026-1001',
      name: 'Holding Alvorada Participações S.A.',
      type: 'pj',
      country: 'BR',
      taxId: '18.420.915/0001-32',
      lei: '',
      city: 'São Paulo',
      email: 'treasury@alvorada.com.br',
      phone: '+55 11 3042-8800',
      riskProfile: 'institutional',
      createdAt: '2026-08-14'
    },
    {
      id: 'CLI-2026-1002',
      name: 'Montclair Family Trust AG',
      type: 'trust',
      country: 'CH',
      taxId: 'CHE-419.820.311',
      lei: '',
      city: 'Zurich',
      email: 'office@montclair-trust.ch',
      phone: '+41 44 218 44 00',
      riskProfile: 'institutional',
      createdAt: '2026-09-02'
    },
    {
      id: 'CLI-2026-1003',
      name: 'Sterling Capital Partners LLC',
      type: 'pj',
      country: 'US',
      taxId: '98-7412055',
      lei: '',
      city: 'New York',
      email: 'desk@sterlingcap.us',
      phone: '+1 212 555 0194',
      riskProfile: 'qualified',
      createdAt: '2026-10-11'
    },
    {
      id: 'CLI-2026-1004',
      name: 'Dr. Marcelo Silveira Ramos',
      type: 'pf',
      country: 'BR',
      taxId: '384.912.605-44',
      lei: '',
      city: 'Rio de Janeiro',
      email: 'marcelo.ramos@private.br',
      phone: '+55 21 98810-4420',
      riskProfile: 'moderate',
      createdAt: '2026-11-05'
    },
    {
      id: 'CLI-2026-1005',
      name: 'Al-Mansoor Private Office',
      type: 'trust',
      country: 'SA',
      taxId: '310482910400003',
      lei: '',
      city: 'Riyadh',
      email: 'wealth@almansoor.sa',
      phone: '+966 11 480 9920',
      riskProfile: 'qualified',
      createdAt: '2026-12-01'
    }
  ];

  const DEFAULT_SERVICES = [
    {
      id: 'SRV-2026-201',
      name: 'Wealth Management & Multi-Family Office',
      category: 'wealth',
      billingCycle: 'quarterly',
      price: 18500,
      currency: 'USD',
      defaultMethod: 'recurring',
      slaTier: 'dedicated',
      taxable: true,
      desc: 'Consolidated global asset allocation, open-architecture custody, and intergenerational governance.',
      active: true,
      contractsCount: 4
    },
    {
      id: 'SRV-2026-202',
      name: 'Cross-Border Tax, Holding & CRS/CARF Structuring',
      category: 'compliance',
      billingCycle: 'one_time',
      price: 14000,
      currency: 'USD',
      defaultMethod: 'swift',
      slaTier: 'priority',
      taxable: true,
      desc: 'International holding architecture, OECD CRS 2.0 / CARF compliance, and succession engineering.',
      active: true,
      contractsCount: 3
    },
    {
      id: 'SRV-2026-203',
      name: 'Corporate Treasury & ISO 20022 Clearing Setup',
      category: 'corporate',
      billingCycle: 'monthly',
      price: 6200,
      currency: 'USD',
      defaultMethod: 'pix',
      slaTier: 'dedicated',
      taxable: true,
      desc: 'Automated multi-currency receivables, VoP anti-fraud controls, and BIS Agorá / Nexus routing.',
      active: true,
      contractsCount: 5
    },
    {
      id: 'SRV-2026-204',
      name: 'M&A Advisory & Protected Escrow Settlement',
      category: 'escrow',
      billingCycle: 'success_fee',
      price: 35000,
      currency: 'USD',
      defaultMethod: 'escrow',
      slaTier: 'dedicated',
      taxable: false,
      desc: 'Confidential buy/sell-side structuring, valuation, and ring-fenced fiduciary closing escrow.',
      active: true,
      contractsCount: 2
    },
    {
      id: 'SRV-2026-205',
      name: 'Structured Credit, Lombard & Sharia Murabaha Desk',
      category: 'credit',
      billingCycle: 'one_time',
      price: 4800,
      currency: 'USD',
      defaultMethod: 'boleto',
      slaTier: 'priority',
      taxable: false,
      desc: 'Securities-backed credit origination, statutory portability analysis, and Zero-Riba Murabaha lines.',
      active: true,
      contractsCount: 3
    },
    {
      id: 'SRV-2026-206',
      name: 'Global Equities, Tokenized Assets & Dividend Custody',
      category: 'markets',
      billingCycle: 'monthly',
      price: 3900,
      currency: 'USD',
      defaultMethod: 'card',
      slaTier: 'standard',
      taxable: true,
      desc: 'Multi-exchange execution (T+1 ready), MiCA regulated digital liquidity, and automated WHT recovery.',
      active: true,
      contractsCount: 4
    }
  ];

  const DEFAULT_MANDATES = [
    {
      id: 'MND-2026-501',
      clientId: 'CLI-2026-1001',
      clientName: 'Holding Alvorada Participações S.A.',
      country: 'BR',
      serviceId: 'SRV-2026-203',
      serviceName: 'Corporate Treasury & ISO 20022 Clearing Setup',
      billingCycle: 'monthly',
      slaTier: 'dedicated',
      fee: 6200,
      currency: 'USD',
      method: 'pix',
      nextBillingDate: '2027-02-01',
      billedCount: 6,
      status: 'active'
    },
    {
      id: 'MND-2026-502',
      clientId: 'CLI-2026-1002',
      clientName: 'Montclair Family Trust AG',
      country: 'CH',
      serviceId: 'SRV-2026-201',
      serviceName: 'Wealth Management & Multi-Family Office',
      billingCycle: 'quarterly',
      slaTier: 'dedicated',
      fee: 18500,
      currency: 'USD',
      method: 'recurring',
      nextBillingDate: '2027-03-15',
      billedCount: 4,
      status: 'active'
    },
    {
      id: 'MND-2026-503',
      clientId: 'CLI-2026-1003',
      clientName: 'Sterling Capital Partners LLC',
      country: 'US',
      serviceId: 'SRV-2026-206',
      serviceName: 'Global Equities, Tokenized Assets & Dividend Custody',
      billingCycle: 'monthly',
      slaTier: 'priority',
      fee: 3900,
      currency: 'USD',
      method: 'swift',
      nextBillingDate: '2027-02-05',
      billedCount: 3,
      status: 'active'
    },
    {
      id: 'MND-2026-504',
      clientId: 'CLI-2026-1005',
      clientName: 'Al-Mansoor Private Office',
      country: 'SA',
      serviceId: 'SRV-2026-205',
      serviceName: 'Structured Credit, Lombard & Sharia Murabaha Desk',
      billingCycle: 'one_time',
      slaTier: 'priority',
      fee: 4800,
      currency: 'USD',
      method: 'swift',
      nextBillingDate: '2027-01-20',
      billedCount: 1,
      status: 'active'
    }
  ];

  /* ==========================================================================
     STATE & HELPERS
     ========================================================================== */
  let clients = [];
  let services = [];
  let mandates = [];

  const getEngine = () => window.VALMONT_ENGINE;
  const getStandards = () => window.VALMONT_STANDARDS;
  const getSec = () => window.VALMONT_SECURITY;
  const getRegime = () => (getEngine() ? getEngine().getActiveRegime() : null);

  const getLang = () => {
    const l = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase();
    const supported = window.VALMONT_SUPPORTED_LANGS || ['pt', 'en', 'es'];
    return supported.includes(l) ? l : 'pt';
  };

  const getDict = () => {
    const d = window.VALMONT_I18N || {};
    return d[getLang()] || d.en || d.pt || {};
  };

  const getR = () => getDict().registry || window.VALMONT_I18N?.en?.registry || window.VALMONT_I18N?.pt?.registry || {};
  const getJ = () => getDict().jurisdiction || window.VALMONT_I18N?.en?.jurisdiction || {};

  const escapeHtml = (s) =>
    getSec()
      ? getSec().escapeHtml(s)
      : String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const convert = (amount, fromCurr, toCurr) => {
    const eng = getEngine();
    return eng ? eng.convertAmount(amount, fromCurr, toCurr) : amount;
  };

  const fmtMoney = (v, curr) => {
    const eng = getEngine();
    const c = curr || (getRegime() ? getRegime().country.currency : 'USD');
    return eng ? eng.formatMoney(v, c, getLang()) : `${c} ${Number(v || 0).toFixed(2)}`;
  };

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

  // DOM References
  const clientsTbody = document.getElementById('clients-tbody');
  const servicesGrid = document.getElementById('services-grid');
  if (!clientsTbody || !servicesGrid) return;

  const clientForm = document.getElementById('client-reg-form');
  const regEditId = document.getElementById('reg-edit-id');
  const regClientName = document.getElementById('reg-client-name');
  const regClientType = document.getElementById('reg-client-type');
  const regClientCountry = document.getElementById('reg-client-country');
  const regClientTaxId = document.getElementById('reg-client-taxid');
  const regClientLei = document.getElementById('reg-client-lei');
  const regClientCity = document.getElementById('reg-client-city');
  const regClientEmail = document.getElementById('reg-client-email');
  const regClientPhone = document.getElementById('reg-client-phone');
  const regClientRisk = document.getElementById('reg-client-risk');
  const regClientError = document.getElementById('reg-client-error');
  const btnRegCancelEdit = document.getElementById('btn-reg-cancel-edit');
  const btnRegFillTaxId = document.getElementById('btn-reg-fill-taxid');
  const btnRegFillLei = document.getElementById('btn-reg-fill-lei');
  const regClientSearch = document.getElementById('reg-client-search');
  const regClientTypeFilter = document.getElementById('reg-client-type-filter');

  const serviceForm = document.getElementById('service-reg-form');
  const srvEditId = document.getElementById('srv-edit-id');
  const btnSrvCancelEdit = document.getElementById('btn-srv-cancel-edit');
  const btnExportClientsCsv = document.getElementById('btn-export-clients-csv');
  const srvName = document.getElementById('srv-name');
  const srvCategory = document.getElementById('srv-category');
  const srvCycle = document.getElementById('srv-cycle');
  const srvPrice = document.getElementById('srv-price');
  const srvMethod = document.getElementById('srv-method');
  const srvSla = document.getElementById('srv-sla');
  const srvDesc = document.getElementById('srv-desc');
  const srvError = document.getElementById('srv-error');
  const serviceAssignClient = document.getElementById('service-assign-client');
  const serviceSearch = document.getElementById('service-search');
  const serviceCategoryFilter = document.getElementById('service-category-filter');
  const serviceCycleFilter = document.getElementById('service-cycle-filter');
  const btnExportServicesCsv = document.getElementById('btn-export-services-csv');
  const mandatesTbody = document.getElementById('mandates-tbody');

  /* ==========================================================================
     PERSISTENCE
     ========================================================================== */
  const loadClients = () => {
    const std = getStandards();
    const sec = getSec();
    try {
      const raw = window.localStorage.getItem(CLIENTS_KEY);
      if (raw) {
        const parsed = sec ? sec.safeJsonParse(raw, null) : JSON.parse(raw);
        const clean = sec ? sec.sanitizeStoredClients(parsed) : (Array.isArray(parsed) && parsed.length ? parsed : null);
        if (clean && clean.length) return clean;
      }
    } catch (_) {
      // Ignore
    }
    return DEFAULT_CLIENTS.map((c) => ({
      ...c,
      lei: c.type !== 'pf' && std ? std.getSampleLeiForCountry(c.country) : ''
    }));
  };

  const loadServices = () => {
    const sec = getSec();
    try {
      const raw = window.localStorage.getItem(SERVICES_KEY);
      if (raw) {
        const parsed = sec ? sec.safeJsonParse(raw, null) : JSON.parse(raw);
        const clean = sec ? sec.sanitizeStoredServices(parsed) : (Array.isArray(parsed) && parsed.length ? parsed : null);
        if (clean && clean.length) return clean;
      }
    } catch (_) {
      // Ignore
    }
    return DEFAULT_SERVICES.map((s) => ({ ...s }));
  };

  const loadMandates = () => {
    const sec = getSec();
    try {
      const raw = window.localStorage.getItem(MANDATES_KEY);
      if (raw) {
        const parsed = sec ? sec.safeJsonParse(raw, null) : JSON.parse(raw);
        const clean = sec ? sec.sanitizeStoredMandates(parsed) : (Array.isArray(parsed) && parsed.length ? parsed : null);
        if (clean && clean.length) return clean;
      }
    } catch (_) {
      // Ignore
    }
    return DEFAULT_MANDATES.map((m) => ({ ...m }));
  };

  const saveAll = () => {
    try {
      window.localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
      window.localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
      window.localStorage.setItem(MANDATES_KEY, JSON.stringify(mandates));
    } catch (_) {
      // Ignore
    }
  };

  /* ==========================================================================
     COUNTRY-ADAPTIVE FORM HYDRATION
     ========================================================================== */
  const syncCountrySelectAndHints = (countryChanged = false) => {
    const eng = getEngine();
    if (!eng) return;
    const active = eng.getActiveRegime();
    const lang = getLang();

    if (regClientCountry) {
      const prev = regClientCountry.value;
      regClientCountry.innerHTML = eng
        .getAllJurisdictions()
        .map((j) => {
          const name = eng.getLocalizedCountryName ? eng.getLocalizedCountryName(j, lang) : j.nameEn;
          return `<option value="${escapeHtml(j.code)}">${escapeHtml(name)} (${escapeHtml(j.code)} · ${escapeHtml(j.currency)})</option>`;
        })
        .join('');
      regClientCountry.value = !countryChanged && prev ? prev : (active ? active.code : 'BR');
    }

    updateClientCountryFieldHints();

    if (srvMethod && active) {
      const rails = active.paymentRails;
      const map = {
        pix: rails.instant.name,
        card: rails.card.name,
        boleto: rails.bankClearing.name,
        swift: rails.swift.name,
        recurring: rails.recurring.name,
        escrow: rails.escrow.name
      };
      Object.entries(map).forEach(([k, label]) => {
        const opt = srvMethod.querySelector(`option[value="${k}"]`);
        if (opt) opt.textContent = label;
      });
    }

    const srvPriceLbl = document.querySelector('label[for="srv-price"]');
    if (srvPriceLbl && active) {
      srvPriceLbl.textContent = srvPriceLbl.textContent.replace(/[（(][A-Z$€£¥₹R$]+[）)]/g, `(${active.country.currency})`);
    }
  };

  const updateClientCountryFieldHints = () => {
    const eng = getEngine();
    if (!eng) return;
    const code = regClientCountry?.value || eng.getActiveCountryCode();
    const reg = eng.getRegime(code);
    if (!reg) return;

    const lbl = document.querySelector('label[for="reg-client-taxid"]');
    if (lbl) lbl.textContent = `${reg.taxId.label} *`;
    if (regClientTaxId) regClientTaxId.placeholder = reg.taxId.placeholder;
    if (btnRegFillTaxId) btnRegFillTaxId.textContent = `Ex: ${reg.taxId.example}`;
    if (regClientPhone && reg.country.dialCode) {
      regClientPhone.placeholder = `${reg.country.dialCode} 000 000 0000`;
    }
    if (regClientCity && !regClientCity.value && reg.country.capitals && reg.country.capitals[0]) {
      regClientCity.placeholder = reg.country.capitals[0];
    }
  };

  /* ==========================================================================
     RENDERING: KPIS, CLIENT DIRECTORY & SERVICES CATALOG
     ========================================================================== */
  const renderKpis = () => {
    const regime = getRegime();
    const localCurr = regime ? regime.country.currency : 'USD';
    const std = getStandards();

    const totalClients = clients.length;
    const pjCount = clients.filter((c) => c.type !== 'pf').length;
    const pfCount = totalClients - pjCount;
    const verifiedCount = clients.filter((c) => {
      const reg = getEngine()?.getRegime(c.country);
      const taxOk = reg ? reg.taxId.validate(c.taxId) : Boolean(c.taxId);
      const leiOk = !c.lei || (std ? std.validateLei(c.lei) : true);
      return taxOk && leiOk;
    }).length;
    const kycPct = totalClients > 0 ? Math.round((verifiedCount / totalClients) * 100) : 0;

    const activeServices = services.filter((s) => s.active);
    const activeMandates = mandates.filter((m) => m.status === 'active');
    const monthlyRevLocal = activeMandates.reduce((acc, m) => {
      const mult = m.billingCycle === 'monthly' ? 1 : m.billingCycle === 'quarterly' ? 1 / 3 : 1 / 12;
      return acc + convert(m.fee, m.currency, localCurr) * mult;
    }, 0);
    const arrLocal = monthlyRevLocal * 12;

    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setEl('reg-kpi-clients', String(totalClients));
    setEl('reg-kpi-clients-hint', `${pjCount} PJ/Trust · ${pfCount} PF`);
    setEl('reg-kpi-kyc', `${kycPct}%`);
    setEl('reg-kpi-kyc-hint', `${verifiedCount}/${totalClients} KYC · vLEI`);
    setEl('reg-kpi-services', `${activeServices.length}/${services.length}`);
    setEl('reg-kpi-mrr', fmtMoney(monthlyRevLocal, localCurr));
    setEl('reg-kpi-mrr-hint', `ARR ${fmtMoney(arrLocal, localCurr)} · ${activeMandates.length} ${getR().activeMandatesUnit || 'active'}`);
  };

  const renderClientAssignSelect = () => {
    if (!serviceAssignClient) return;
    const prev = serviceAssignClient.value;
    serviceAssignClient.innerHTML = clients
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.country)})</option>`)
      .join('');
    if (prev && clients.some((c) => c.id === prev)) {
      serviceAssignClient.value = prev;
    }
  };

  const renderClientsTable = () => {
    const r = getR();
    const eng = getEngine();
    const std = getStandards();
    const q = (regClientSearch?.value || '').trim().toLowerCase();
    const typeFilter = regClientTypeFilter?.value || 'all';

    const filtered = clients.filter((c) => {
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.taxId || '').toLowerCase().includes(q) ||
        (c.country || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      clientsTbody.innerHTML = `<tr><td colspan="6" class="ledger-empty">${escapeHtml(r.emptyClients || 'No registered clients found.')}</td></tr>`;
      return;
    }

    const typeLabels = r.types || { pf: 'Individual (PF)', pj: 'Corporate (PJ)', trust: 'Family Office / Trust' };
    const riskLabels = r.risks || { conservative: 'Conservative', moderate: 'Moderate', qualified: 'Qualified', institutional: 'Institutional' };

    clientsTbody.innerHTML = filtered
      .map((c) => {
        const reg = eng ? eng.getRegime(c.country) : null;
        const countryName = reg && eng.getLocalizedCountryName ? eng.getLocalizedCountryName(reg.country, getLang()) : c.country;
        const leiValid = Boolean(c.lei && std && std.validateLei(c.lei));
        const sanctionLevel = reg ? reg.sanctions.level : 'standard';
        const kycTagClass = sanctionLevel === 'standard' ? 'aml-tag' : 'aml-tag aml-tag--edd';
        const kycText =
          sanctionLevel !== 'standard'
            ? reg.sanctions.label
            : leiValid
            ? 'KYC + vLEI OK'
            : 'KYC Verified';

        return `
          <tr>
            <td data-label="${escapeHtml(r.colClient || 'Client')}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(c.name)}</span>
                <span class="ledger-client__ref">${escapeHtml(c.id)} · ${escapeHtml(c.email || c.phone || '—')}</span>
              </div>
            </td>
            <td data-label="${escapeHtml(r.colType || 'Type')}">
              <span class="method-pill">${escapeHtml(typeLabels[c.type] || c.type.toUpperCase())}</span>
              <div class="iso-code">${escapeHtml(riskLabels[c.riskProfile] || c.riskProfile)}</div>
            </td>
            <td data-label="${escapeHtml(r.colCountry || 'Jurisdiction')}">
              <strong>${escapeHtml(countryName)} (${escapeHtml(c.country)})</strong>
              <div class="iso-code">${escapeHtml(c.city || (reg && reg.country.capitals && reg.country.capitals[0]) || '—')}</div>
            </td>
            <td data-label="${escapeHtml(r.colTaxLei || 'Tax ID / LEI')}">
              <span class="iso-code">${escapeHtml(c.taxId || '—')}</span>
              ${c.lei ? `<div class="iso-code" style="color:${leiValid ? '#9DD6B2' : '#F6A6A6'}">LEI: ${escapeHtml(c.lei)}</div>` : ''}
            </td>
            <td data-label="${escapeHtml(r.colKyc || 'KYC / AML')}">
              <span class="${kycTagClass}">${escapeHtml(kycText)}</span>
            </td>
            <td class="is-actions" data-label="${escapeHtml(r.colActions || 'Actions')}">
              <div class="row-actions">
                <button type="button" class="row-btn row-btn--gold" data-bill-client="${escapeHtml(c.id)}">${escapeHtml(r.btnBill || 'Bill')}</button>
                <button type="button" class="row-btn" data-edit-client="${escapeHtml(c.id)}">${escapeHtml(r.btnEdit || 'Edit')}</button>
                <button type="button" class="row-btn row-btn--danger" data-delete-client="${escapeHtml(c.id)}" aria-label="Delete">×</button>
              </div>
            </td>
          </tr>`;
      })
      .join('');
  };

  const renderServicesCatalog = () => {
    const r = getR();
    const regime = getRegime();
    const localCurr = regime ? regime.country.currency : 'USD';
    const taxMeta = getServiceTaxMeta(regime);
    const catFilter = serviceCategoryFilter?.value || 'all';
    const cycleFilter = serviceCycleFilter?.value || 'all';
    const q = (serviceSearch?.value || '').trim().toLowerCase();

    const catLabels = r.categories || {
      wealth: 'Wealth & MFO',
      corporate: 'Corporate Treasury',
      credit: 'Credit & Sharia',
      markets: 'Equities & Custody',
      compliance: 'Tax & CARF',
      escrow: 'M&A & Escrow'
    };
    const cycleLabels = r.cycles || {
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      one_time: 'One-Time',
      success_fee: 'Success Fee'
    };
    const slaLabels = r.slas || {
      standard: 'SLA 24h',
      priority: 'SLA 4h Priority',
      dedicated: 'SLA 24/7 Dedicated'
    };

    const list = services.filter((s) => {
      if (catFilter !== 'all' && s.category !== catFilter) return false;
      if (cycleFilter !== 'all' && s.billingCycle !== cycleFilter) return false;
      if (q && !s.name.toLowerCase().includes(q) && !(s.desc || '').toLowerCase().includes(q) && !s.id.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) {
      servicesGrid.innerHTML = `<p class="modal__prose" style="grid-column:1/-1;text-align:center;">${escapeHtml(r.emptyServices || 'No services in this category.')}</p>`;
      return;
    }

    const railName = (methodKey) => {
      if (!regime) return methodKey.toUpperCase();
      const map = {
        pix: regime.paymentRails.instant.name,
        card: regime.paymentRails.card.name,
        boleto: regime.paymentRails.bankClearing.name,
        swift: regime.paymentRails.swift.name,
        recurring: regime.paymentRails.recurring.name,
        escrow: regime.paymentRails.escrow.name
      };
      return map[methodKey] || regime.paymentRails.instant.name;
    };

    servicesGrid.innerHTML = list
      .map((s) => {
        const localPrice = convert(s.price, s.currency, localCurr);
        const effTaxRate = s.taxable === false ? 0 : taxMeta.rate;
        const totalWithTax = localPrice * (1 + effTaxRate);
        const activeCount = mandates.filter((m) => m.serviceId === s.id && m.status === 'active').length;
        const slaText = slaLabels[s.slaTier || 'priority'] || 'SLA 4h';
        return `
          <article class="service-catalog-card ${s.active ? '' : 'is-paused'}">
            <div class="service-catalog-card__top">
              <span class="method-pill">${escapeHtml(catLabels[s.category] || s.category)}</span>
              <span class="sla-pill sla-pill--${escapeHtml(s.slaTier || 'priority')}">${escapeHtml(slaText)}</span>
            </div>
            <h5 class="service-catalog-card__title">${escapeHtml(s.name)}</h5>
            <p class="service-catalog-card__desc">${escapeHtml(s.desc)}</p>
            <div class="service-catalog-card__meta-strip">
              <span class="iso-code">${escapeHtml(cycleLabels[s.billingCycle] || s.billingCycle)} · ${activeCount || s.contractsCount} ${escapeHtml(r.activeMandatesUnit || 'active')}</span>
              <span class="iso-code">${effTaxRate > 0 ? `+${escapeHtml(taxMeta.label)}` : '0% Tax'}</span>
            </div>
            <div class="service-catalog-card__price-row">
              <div>
                <strong class="service-catalog-card__price">${fmtMoney(localPrice, localCurr)}</strong>
                ${effTaxRate > 0 ? `<div class="iso-code">Total: ${fmtMoney(totalWithTax, localCurr)}</div>` : ''}
              </div>
              <span class="iso-code">${escapeHtml(railName(s.defaultMethod))}</span>
            </div>
            <div class="service-catalog-card__actions">
              <button type="button" class="row-btn row-btn--gold" data-contract-service="${escapeHtml(s.id)}" ${!s.active || !clients.length ? 'disabled' : ''}>
                ${escapeHtml(r.btnContract || 'Contract & Bill')}
              </button>
              <button type="button" class="row-btn" data-edit-service="${escapeHtml(s.id)}">
                ${escapeHtml(r.btnEdit || 'Edit')}
              </button>
              <button type="button" class="row-btn" data-toggle-service="${escapeHtml(s.id)}">
                ${escapeHtml(s.active ? (r.btnPause || 'Pause') : (r.btnResume || 'Activate'))}
              </button>
              <button type="button" class="row-btn row-btn--danger" data-delete-service="${escapeHtml(s.id)}" aria-label="Delete">×</button>
            </div>
          </article>`;
      })
      .join('');
  };

  const renderMandatesLedger = () => {
    if (!mandatesTbody) return;
    const r = getR();
    const regime = getRegime();
    const localCurr = regime ? regime.country.currency : 'USD';
    const taxMeta = getServiceTaxMeta(regime);
    const cycleLabels = r.cycles || { monthly: 'Monthly', quarterly: 'Quarterly', one_time: 'One-Time', success_fee: 'Success Fee' };
    const statusLabels = r.mandateStatuses || { active: 'Active', suspended: 'Paused', completed: 'Completed' };
    const statusCss = { active: 'paid', suspended: 'processing', completed: 'pending' };

    if (!mandates.length) {
      mandatesTbody.innerHTML = `<tr><td colspan="6" class="ledger-empty">${escapeHtml(r.emptyMandates || 'No active service mandates yet.')}</td></tr>`;
      return;
    }

    mandatesTbody.innerHTML = mandates
      .map((m) => {
        const feeLocal = convert(m.fee, m.currency, localCurr);
        const grossLocal = feeLocal * (1 + taxMeta.rate);
        return `
          <tr>
            <td data-label="${escapeHtml(r.colMandate || 'Mandate')}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(m.clientName)}</span>
                <span class="ledger-client__ref">${escapeHtml(m.id)} · ${escapeHtml(m.country)} · ${m.billedCount}× billed</span>
              </div>
            </td>
            <td data-label="${escapeHtml(r.colService || 'Service')}">
              <div class="ledger-client">
                <span class="ledger-client__name">${escapeHtml(m.serviceName)}</span>
                <span class="iso-code">${escapeHtml(cycleLabels[m.billingCycle] || m.billingCycle)} · SLA ${escapeHtml((m.slaTier || 'priority').toUpperCase())}</span>
              </div>
            </td>
            <td class="is-num" data-label="${escapeHtml(r.colFee || 'Fee + Tax')}">
              <strong>${fmtMoney(grossLocal, localCurr)}</strong>
              <div class="iso-code">${fmtMoney(feeLocal, localCurr)} + ${escapeHtml(taxMeta.label)}</div>
            </td>
            <td data-label="${escapeHtml(r.colNextBill || 'Next Billing')}">${escapeHtml(m.nextBillingDate)}</td>
            <td data-label="${escapeHtml(r.colStatus || 'Status')}">
              <span class="status-badge status-badge--${statusCss[m.status] || 'paid'}">${escapeHtml(statusLabels[m.status] || m.status)}</span>
            </td>
            <td class="is-actions" data-label="${escapeHtml(r.colActions || 'Actions')}">
              <div class="row-actions">
                ${
                  m.status === 'active'
                    ? `<button type="button" class="row-btn row-btn--gold" data-bill-mandate="${escapeHtml(m.id)}">${escapeHtml(r.btnBillCycle || 'Bill Cycle')}</button>`
                    : ''
                }
                ${
                  m.status !== 'completed'
                    ? `<button type="button" class="row-btn" data-toggle-mandate="${escapeHtml(m.id)}">${escapeHtml(m.status === 'active' ? (r.btnPause || 'Pause') : (r.btnResume || 'Activate'))}</button>
                       <button type="button" class="row-btn row-btn--danger" data-complete-mandate="${escapeHtml(m.id)}" title="${escapeHtml(r.btnComplete || 'Complete')}">✓</button>`
                    : `<span class="iso-code">${escapeHtml(statusLabels.completed || 'Completed')}</span>`
                }
              </div>
            </td>
          </tr>`;
      })
      .join('');
  };

  const renderAll = (countryChanged = false) => {
    syncCountrySelectAndHints(countryChanged);
    renderKpis();
    renderClientAssignSelect();
    renderClientsTable();
    renderServicesCatalog();
    renderMandatesLedger();
  };

  /* ==========================================================================
     EVENTS: CLIENT REGISTRATION CRUD & BILLING BRIDGE
     ========================================================================== */
  const resetClientForm = () => {
    if (regEditId) regEditId.value = '';
    clientForm?.reset();
    if (btnRegCancelEdit) btnRegCancelEdit.hidden = true;
    if (regClientError) regClientError.textContent = '';
    syncCountrySelectAndHints(true);
  };

  regClientCountry?.addEventListener('change', updateClientCountryFieldHints);

  btnRegFillTaxId?.addEventListener('click', () => {
    const code = regClientCountry?.value || getEngine()?.getActiveCountryCode() || 'BR';
    const reg = getEngine()?.getRegime(code);
    if (reg && regClientTaxId) {
      regClientTaxId.value = reg.taxId.example;
      if (regClientError) regClientError.textContent = '';
    }
  });

  btnRegFillLei?.addEventListener('click', () => {
    const std = getStandards();
    const code = regClientCountry?.value || getEngine()?.getActiveCountryCode() || 'BR';
    if (std && regClientLei) {
      regClientLei.value = std.getSampleLeiForCountry(code);
      if (regClientError) regClientError.textContent = '';
    }
  });

  btnRegCancelEdit?.addEventListener('click', resetClientForm);

  clientForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const sec = getSec();
    const std = getStandards();
    const eng = getEngine();
    const r = getR();
    const j = getJ();
    const clean = (v, max) => (sec ? sec.sanitizeText(v, max) : String(v || '').trim().slice(0, max));

    const name = clean(regClientName?.value, 140);
    const type = regClientType?.value || 'pj';
    const country = (regClientCountry?.value || eng?.getActiveCountryCode() || 'BR').toUpperCase();
    const taxId = clean(regClientTaxId?.value, 40);
    const lei = clean(regClientLei?.value, 20).replace(/\s+/g, '').toUpperCase();
    const city = clean(regClientCity?.value, 35);
    const email = clean(regClientEmail?.value, 120);
    const phone = clean(regClientPhone?.value, 32);
    const riskProfile = regClientRisk?.value || 'qualified';
    const reg = eng ? eng.getRegime(country) : null;

    if (name.length < 3) {
      if (regClientError) regClientError.textContent = r.clientValidationError || 'Enter a valid client name and Tax ID.';
      return;
    }
    if (reg && !reg.taxId.validate(taxId)) {
      if (regClientError) {
        regClientError.textContent = `${j.taxIdInvalid || 'Invalid Tax ID'} (${reg.taxId.label} · ex.: ${reg.taxId.example})`;
      }
      return;
    }
    if (lei && std && !std.validateLei(lei)) {
      if (regClientError) {
        regClientError.textContent = `Invalid ISO 17442 LEI (MOD 97-10). Ex.: ${std.getSampleLeiForCountry(country)}`;
      }
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      if (regClientError) regClientError.textContent = r.emailInvalidError || 'Enter a valid email address.';
      return;
    }

    if (regClientError) regClientError.textContent = '';
    const editId = regEditId?.value || '';

    if (editId) {
      const target = clients.find((c) => c.id === editId);
      if (target) {
        Object.assign(target, {
          name,
          type,
          country,
          taxId,
          lei,
          city: city || (reg && reg.country.capitals && reg.country.capitals[0]) || '',
          email,
          phone,
          riskProfile
        });
        saveAll();
        document.dispatchEvent(
          new CustomEvent('valmont:audit', {
            detail: { msg: `${editId} · Updated KYC/KYB profile for ${name} (${country})`, norm: reg ? `${reg.fiu} · KYC` : 'KYC' }
          })
        );
        showToast(r.toastClientUpdated || 'Client profile updated.');
      }
    } else {
      const seq = sec ? sec.secureRandomInt(1100, 9899) : Math.floor(1100 + Math.random() * 8800);
      const id = `CLI-${new Date().getFullYear()}-${seq}`;
      clients.unshift({
        id,
        name,
        type,
        country,
        taxId,
        lei,
        city: city || (reg && reg.country.capitals && reg.country.capitals[0]) || '',
        email,
        phone,
        riskProfile,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      saveAll();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: {
            msg: `${id} · Onboarded ${type.toUpperCase()} client ${name} (${country}${lei ? ' · vLEI' : ''})`,
            norm: reg ? `${reg.fiu} · ${reg.privacyLaw.code}` : 'KYC · FATF'
          }
        })
      );
      showToast(r.toastClientCreated || 'Client registered with KYC screening.');
    }

    resetClientForm();
    renderAll(false);
  });

  regClientSearch?.addEventListener('input', renderClientsTable);
  regClientTypeFilter?.addEventListener('change', renderClientsTable);

  clientsTbody.addEventListener('click', (e) => {
    const billBtn = e.target.closest('[data-bill-client]');
    if (billBtn) {
      const c = clients.find((item) => item.id === billBtn.dataset.billClient);
      if (!c) return;
      const reg = getEngine()?.getRegime(c.country);
      document.dispatchEvent(
        new CustomEvent('valmont:prefillcharge', {
          detail: {
            client: c.name,
            taxId: c.taxId,
            jurisdiction: c.country,
            city: c.city,
            lei: c.lei,
            currency: reg ? reg.country.currency : 'USD',
            method: c.country === getEngine()?.getActiveCountryCode() ? 'pix' : 'swift',
            desc: `Advisory Mandate · ${c.id}`
          }
        })
      );
      return;
    }

    const editBtn = e.target.closest('[data-edit-client]');
    if (editBtn) {
      const c = clients.find((item) => item.id === editBtn.dataset.editClient);
      if (!c) return;
      if (regEditId) regEditId.value = c.id;
      if (regClientName) regClientName.value = c.name;
      if (regClientType) regClientType.value = c.type;
      if (regClientCountry) regClientCountry.value = c.country;
      updateClientCountryFieldHints();
      if (regClientTaxId) regClientTaxId.value = c.taxId;
      if (regClientLei) regClientLei.value = c.lei || '';
      if (regClientCity) regClientCity.value = c.city || '';
      if (regClientEmail) regClientEmail.value = c.email || '';
      if (regClientPhone) regClientPhone.value = c.phone || '';
      if (regClientRisk) regClientRisk.value = c.riskProfile || 'qualified';
      if (btnRegCancelEdit) btnRegCancelEdit.hidden = false;
      regClientName?.focus();
      return;
    }

    const delBtn = e.target.closest('[data-delete-client]');
    if (delBtn) {
      const id = delBtn.dataset.deleteClient;
      clients = clients.filter((item) => item.id !== id);
      saveAll();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: { msg: `${id} · Removed client from active KYC registry`, norm: 'DORA · Privacy' }
        })
      );
      renderAll(false);
      showToast(getR().toastClientDeleted || 'Client removed.');
    }
  });

  /* ==========================================================================
     EVENTS: SERVICES CATALOG CRUD & 1-CLICK CONTRACTING INTO TREASURY
     ========================================================================== */
  const resetServiceForm = () => {
    if (srvEditId) srvEditId.value = '';
    serviceForm?.reset();
    if (btnSrvCancelEdit) btnSrvCancelEdit.hidden = true;
    if (srvError) srvError.textContent = '';
  };

  btnSrvCancelEdit?.addEventListener('click', resetServiceForm);

  btnExportClientsCsv?.addEventListener('click', () => {
    const sec = getSec();
    const active = getRegime();
    const cell = (v) => (sec ? sec.sanitizeCsvCell(v) : `"${String(v).replace(/"/g, '""')}"`);
    const header = ['ClientID', 'Name', 'EntityType', 'Country', 'City', 'TaxID', 'LEI_ISO17442', 'Email', 'Phone', 'Suitability', 'CreatedAt'];
    const rows = clients.map((c) =>
      [c.id, c.name, c.type.toUpperCase(), c.country, c.city || '', c.taxId || '', c.lei || '', c.email || '', c.phone || '', c.riskProfile, c.createdAt]
        .map(cell)
        .join(',')
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `valmont-clients-kyc-${active ? active.code.toLowerCase() : 'global'}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: { msg: `Exported KYC/KYB client directory CSV (${clients.length} entities)`, norm: active ? `${active.fiu} · ${active.privacyLaw.code}` : 'KYC · Privacy' }
      })
    );
    showToast(getR().toastClientsExported || 'Client KYC directory CSV exported.');
  });

  serviceForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const sec = getSec();
    const r = getR();
    const regime = getRegime();
    const localCurr = regime ? regime.country.currency : 'USD';
    const clean = (v, max) => (sec ? sec.sanitizeText(v, max) : String(v || '').trim().slice(0, max));

    const name = clean(srvName?.value, 120);
    const category = srvCategory?.value || 'wealth';
    const billingCycle = srvCycle?.value || 'monthly';
    const price = sec ? sec.clampAmount(parseFloat(srvPrice?.value || '0'), 0, 1e12) : parseFloat(srvPrice?.value || '0');
    const defaultMethod = srvMethod?.value || 'pix';
    const slaTier = srvSla?.value || 'priority';
    const desc = clean(srvDesc?.value, 220);

    if (name.length < 3 || !Number.isFinite(price) || price <= 0) {
      if (srvError) srvError.textContent = r.serviceValidationError || 'Enter a service name and valid price.';
      return;
    }
    if (srvError) srvError.textContent = '';

    const editId = srvEditId?.value || '';
    if (editId) {
      const target = services.find((s) => s.id === editId);
      if (target) {
        Object.assign(target, {
          name,
          category,
          billingCycle,
          price,
          currency: localCurr,
          defaultMethod,
          slaTier,
          desc: desc || target.desc
        });
        saveAll();
        document.dispatchEvent(
          new CustomEvent('valmont:audit', {
            detail: { msg: `${editId} · Updated service "${name}" (${fmtMoney(price, localCurr)})`, norm: 'Service Catalog' }
          })
        );
        showToast(r.toastServiceUpdated || 'Financial service updated.');
      }
    } else {
      const seq = sec ? sec.secureRandomInt(300, 999) : Math.floor(300 + Math.random() * 700);
      const id = `SRV-${new Date().getFullYear()}-${seq}`;
      services.unshift({
        id,
        name,
        category,
        billingCycle,
        price,
        currency: localCurr,
        defaultMethod,
        slaTier,
        taxable: true,
        desc: desc || `${name} · ${regime ? regime.country.code : 'GLOBAL'}`,
        active: true,
        contractsCount: 0
      });
      saveAll();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: { msg: `${id} · Registered service "${name}" (${fmtMoney(price, localCurr)} · SLA ${slaTier.toUpperCase()})`, norm: 'Service Catalog' }
        })
      );
      showToast(r.toastServiceCreated || 'Financial service added to catalog.');
    }
    resetServiceForm();
    renderAll(false);
  });

  serviceSearch?.addEventListener('input', renderServicesCatalog);
  serviceCategoryFilter?.addEventListener('change', renderServicesCatalog);
  serviceCycleFilter?.addEventListener('change', renderServicesCatalog);

  btnExportServicesCsv?.addEventListener('click', () => {
    const sec = getSec();
    const active = getRegime();
    const cell = (v) => (sec ? sec.sanitizeCsvCell(v) : `"${String(v).replace(/"/g, '""')}"`);
    const header = ['MandateID', 'Client', 'Country', 'Service', 'Cycle', 'SLA', 'Fee', 'Currency', 'NextBilling', 'BilledCycles', 'Status'];
    const rows = mandates.map((m) =>
      [m.id, m.clientName, m.country, m.serviceName, m.billingCycle, m.slaTier, m.fee.toFixed(2), m.currency, m.nextBillingDate, m.billedCount, m.status]
        .map(cell)
        .join(',')
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `valmont-mandates-${active ? active.code.toLowerCase() : 'global'}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: { msg: `Exported service mandates CSV (${mandates.length} contracts)`, norm: 'Service Mandates' }
      })
    );
    showToast(getR().toastMandatesExported || 'Service mandates CSV exported.');
  });

  const advanceDateISO = (iso, days) => {
    const dt = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00Z`) : new Date();
    dt.setUTCDate(dt.getUTCDate() + days);
    return dt.toISOString().slice(0, 10);
  };

  servicesGrid.addEventListener('click', (e) => {
    const contractBtn = e.target.closest('[data-contract-service]');
    if (contractBtn) {
      const s = services.find((item) => item.id === contractBtn.dataset.contractService);
      const c = clients.find((item) => item.id === serviceAssignClient?.value) || clients[0];
      if (!s || !c) return;
      const eng = getEngine();
      const sec = getSec();
      const regime = getRegime();
      const localCurr = regime ? regime.country.currency : 'USD';
      const taxMeta = getServiceTaxMeta(regime);
      const effTaxRate = s.taxable === false ? 0 : taxMeta.rate;
      const dec = eng ? eng.getCurrencyMeta(localCurr).decimals : 2;
      const billedLocal = Number((convert(s.price, s.currency, localCurr) * (1 + effTaxRate)).toFixed(dec));
      const dueDate = eng && typeof eng.nextBusinessDateISO === 'function' ? eng.nextBusinessDateISO(5) : new Date().toISOString().slice(0, 10);
      const cycleDays = s.billingCycle === 'monthly' ? 30 : s.billingCycle === 'quarterly' ? 90 : 365;
      const seq = sec ? sec.secureRandomInt(510, 999) : Math.floor(510 + Math.random() * 489);
      const mndId = `MND-${new Date().getFullYear()}-${seq}`;

      s.contractsCount = (s.contractsCount || 0) + 1;
      mandates.unshift({
        id: mndId,
        clientId: c.id,
        clientName: c.name,
        country: c.country,
        serviceId: s.id,
        serviceName: s.name,
        billingCycle: s.billingCycle,
        slaTier: s.slaTier || 'priority',
        fee: s.price,
        currency: s.currency,
        method: s.defaultMethod,
        nextBillingDate: advanceDateISO(dueDate, cycleDays),
        billedCount: 1,
        status: 'active'
      });
      saveAll();
      renderAll(false);

      document.dispatchEvent(
        new CustomEvent('valmont:treasurycredit', {
          detail: {
            client: c.name,
            taxId: c.taxId,
            city: c.city,
            lei: c.lei,
            jurisdiction: c.country,
            desc: `${s.name} (${mndId}${effTaxRate > 0 ? ` · ${taxMeta.label}` : ''})`,
            method: s.defaultMethod,
            currency: localCurr,
            amount: billedLocal,
            dueDate,
            status: 'pending',
            norm: `Mandate · ${mndId}`
          }
        })
      );
      showToast(`${getR().toastServiceContracted || 'Service contracted & billed to Treasury:'} ${c.name}`);
      return;
    }

    const editSrvBtn = e.target.closest('[data-edit-service]');
    if (editSrvBtn) {
      const s = services.find((item) => item.id === editSrvBtn.dataset.editService);
      if (!s) return;
      const localCurr = getRegime()?.country.currency || s.currency;
      if (srvEditId) srvEditId.value = s.id;
      if (srvName) srvName.value = s.name;
      if (srvCategory) srvCategory.value = s.category;
      if (srvCycle) srvCycle.value = s.billingCycle;
      if (srvPrice) srvPrice.value = String(Number(convert(s.price, s.currency, localCurr).toFixed(2)));
      if (srvMethod) srvMethod.value = s.defaultMethod;
      if (srvSla) srvSla.value = s.slaTier || 'priority';
      if (srvDesc) srvDesc.value = s.desc || '';
      if (btnSrvCancelEdit) btnSrvCancelEdit.hidden = false;
      srvName?.focus();
      return;
    }

    const toggleBtn = e.target.closest('[data-toggle-service]');
    if (toggleBtn) {
      const s = services.find((item) => item.id === toggleBtn.dataset.toggleService);
      if (!s) return;
      s.active = !s.active;
      saveAll();
      renderAll(false);
      return;
    }

    const delBtn = e.target.closest('[data-delete-service]');
    if (delBtn) {
      const id = delBtn.dataset.deleteService;
      services = services.filter((item) => item.id !== id);
      saveAll();
      renderAll(false);
      showToast(getR().toastServiceDeleted || 'Service removed from catalog.');
    }
  });

  mandatesTbody?.addEventListener('click', (e) => {
    const billBtn = e.target.closest('[data-bill-mandate]');
    if (billBtn) {
      const m = mandates.find((item) => item.id === billBtn.dataset.billMandate);
      if (!m || m.status !== 'active') return;
      const eng = getEngine();
      const regime = getRegime();
      const localCurr = regime ? regime.country.currency : 'USD';
      const taxMeta = getServiceTaxMeta(regime);
      const dec = eng ? eng.getCurrencyMeta(localCurr).decimals : 2;
      const billedLocal = Number((convert(m.fee, m.currency, localCurr) * (1 + taxMeta.rate)).toFixed(dec));
      const c = clients.find((item) => item.id === m.clientId);
      const cycleDays = m.billingCycle === 'monthly' ? 30 : m.billingCycle === 'quarterly' ? 90 : 365;

      m.billedCount = (m.billedCount || 0) + 1;
      m.nextBillingDate = advanceDateISO(m.nextBillingDate, cycleDays);
      saveAll();
      renderAll(false);

      document.dispatchEvent(
        new CustomEvent('valmont:treasurycredit', {
          detail: {
            client: m.clientName,
            taxId: c ? c.taxId : 'KYC-MANDATE',
            city: c ? c.city : '',
            lei: c ? c.lei : '',
            jurisdiction: m.country,
            desc: `${m.serviceName} (${m.id} · Cycle #${m.billedCount})`,
            method: m.method,
            currency: localCurr,
            amount: billedLocal,
            dueDate: m.nextBillingDate,
            status: 'pending',
            norm: `Recurring · ${m.id}`
          }
        })
      );
      showToast(`${getR().toastMandateBilled || 'Recurring cycle billed to Treasury:'} ${m.id}`);
      return;
    }

    const togBtn = e.target.closest('[data-toggle-mandate]');
    if (togBtn) {
      const m = mandates.find((item) => item.id === togBtn.dataset.toggleMandate);
      if (!m || m.status === 'completed') return;
      m.status = m.status === 'active' ? 'suspended' : 'active';
      saveAll();
      renderAll(false);
      return;
    }

    const compBtn = e.target.closest('[data-complete-mandate]');
    if (compBtn) {
      const m = mandates.find((item) => item.id === compBtn.dataset.completeMandate);
      if (!m) return;
      m.status = 'completed';
      saveAll();
      document.dispatchEvent(
        new CustomEvent('valmont:audit', {
          detail: { msg: `${m.id} · Completed service mandate for ${m.clientName}`, norm: 'Mandate Lifecycle' }
        })
      );
      renderAll(false);
      showToast(getR().toastMandateCompleted || 'Service mandate marked as completed.');
    }
  });

  /* ==========================================================================
     BOOT & CROSS-MODULE EVENT SYNC
     ========================================================================== */
  document.addEventListener('valmont:langchange', () => renderAll(false));
  document.addEventListener('valmont:countrychange', () => renderAll(true));
  document.addEventListener('valmont:fxupdated', () => renderAll(false));
  document.addEventListener('valmont:resetdemo', () => {
    const std = getStandards();
    clients = DEFAULT_CLIENTS.map((c) => ({
      ...c,
      lei: c.type !== 'pf' && std ? std.getSampleLeiForCountry(c.country) : ''
    }));
    services = DEFAULT_SERVICES.map((s) => ({ ...s }));
    mandates = DEFAULT_MANDATES.map((m) => ({ ...m }));
    saveAll();
    resetClientForm();
    resetServiceForm();
    renderAll(true);
  });

  clients = loadClients();
  services = loadServices();
  mandates = loadMandates();
  renderAll(true);
})();
