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
      desc: 'Multi-exchange execution (T+1 ready), MiCA regulated digital liquidity, and automated WHT recovery.',
      active: true,
      contractsCount: 4
    }
  ];

  /* ==========================================================================
     STATE & HELPERS
     ========================================================================== */
  let clients = [];
  let services = [];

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
  const srvName = document.getElementById('srv-name');
  const srvCategory = document.getElementById('srv-category');
  const srvCycle = document.getElementById('srv-cycle');
  const srvPrice = document.getElementById('srv-price');
  const srvMethod = document.getElementById('srv-method');
  const srvDesc = document.getElementById('srv-desc');
  const srvError = document.getElementById('srv-error');
  const serviceAssignClient = document.getElementById('service-assign-client');
  const serviceCategoryFilter = document.getElementById('service-category-filter');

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

  const saveAll = () => {
    try {
      window.localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
      window.localStorage.setItem(SERVICES_KEY, JSON.stringify(services));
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
    // Annualized monthly-equivalent recurring revenue across active contracts
    const monthlyRevLocal = activeServices.reduce((acc, s) => {
      const mult = s.billingCycle === 'monthly' ? 1 : s.billingCycle === 'quarterly' ? 1 / 3 : 1 / 12;
      const perUnitLocal = convert(s.price, s.currency, localCurr);
      return acc + perUnitLocal * Math.max(s.contractsCount || 0, 0) * mult;
    }, 0);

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
    const catFilter = serviceCategoryFilter?.value || 'all';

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

    const list = services.filter((s) => catFilter === 'all' || s.category === catFilter);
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
        return `
          <article class="service-catalog-card ${s.active ? '' : 'is-paused'}">
            <div class="service-catalog-card__top">
              <span class="method-pill">${escapeHtml(catLabels[s.category] || s.category)}</span>
              <span class="iso-code">${escapeHtml(cycleLabels[s.billingCycle] || s.billingCycle)} · ${s.contractsCount} ${escapeHtml(r.activeMandatesUnit || 'active')}</span>
            </div>
            <h5 class="service-catalog-card__title">${escapeHtml(s.name)}</h5>
            <p class="service-catalog-card__desc">${escapeHtml(s.desc)}</p>
            <div class="service-catalog-card__price-row">
              <strong class="service-catalog-card__price">${fmtMoney(localPrice, localCurr)}</strong>
              <span class="iso-code">${escapeHtml(railName(s.defaultMethod))}</span>
            </div>
            <div class="service-catalog-card__actions">
              <button type="button" class="row-btn row-btn--gold" data-contract-service="${escapeHtml(s.id)}" ${!s.active || !clients.length ? 'disabled' : ''}>
                ${escapeHtml(r.btnContract || 'Contract & Bill')}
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

  const renderAll = (countryChanged = false) => {
    syncCountrySelectAndHints(countryChanged);
    renderKpis();
    renderClientAssignSelect();
    renderClientsTable();
    renderServicesCatalog();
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
    const desc = clean(srvDesc?.value, 220);

    if (name.length < 3 || !Number.isFinite(price) || price <= 0) {
      if (srvError) srvError.textContent = r.serviceValidationError || 'Enter a service name and valid price.';
      return;
    }
    if (srvError) srvError.textContent = '';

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
      desc: desc || `${name} · ${regime ? regime.country.code : 'GLOBAL'}`,
      active: true,
      contractsCount: 0
    });
    saveAll();
    serviceForm.reset();
    document.dispatchEvent(
      new CustomEvent('valmont:audit', {
        detail: { msg: `${id} · Registered service "${name}" (${fmtMoney(price, localCurr)})`, norm: 'Service Catalog' }
      })
    );
    renderAll(false);
    showToast(r.toastServiceCreated || 'Financial service added to catalog.');
  });

  serviceCategoryFilter?.addEventListener('change', renderServicesCatalog);

  servicesGrid.addEventListener('click', (e) => {
    const contractBtn = e.target.closest('[data-contract-service]');
    if (contractBtn) {
      const s = services.find((item) => item.id === contractBtn.dataset.contractService);
      const c = clients.find((item) => item.id === serviceAssignClient?.value) || clients[0];
      if (!s || !c) return;
      const eng = getEngine();
      const regime = getRegime();
      const localCurr = regime ? regime.country.currency : 'USD';
      const billedLocal = Number(convert(s.price, s.currency, localCurr).toFixed(eng ? eng.getCurrencyMeta(localCurr).decimals : 2));
      const dueDate = eng && typeof eng.nextBusinessDateISO === 'function' ? eng.nextBusinessDateISO(5) : new Date().toISOString().slice(0, 10);

      s.contractsCount = (s.contractsCount || 0) + 1;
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
            desc: `${s.name} (${s.id})`,
            method: s.defaultMethod,
            currency: localCurr,
            amount: billedLocal,
            dueDate,
            status: 'pending',
            norm: `Mandate · ${s.id}`
          }
        })
      );
      showToast(`${getR().toastServiceContracted || 'Service contracted & billed to Treasury:'} ${c.name}`);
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
    saveAll();
    resetClientForm();
    renderAll(true);
  });

  clients = loadClients();
  services = loadServices();
  renderAll(true);
})();
