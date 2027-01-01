/**
 * VALMONT PRIVATE — Institutional Experience, 9-Language (+RTL) & Global Jurisdiction Controller
 * Manages PT/EN/ES/FR/DE/IT/ZH/JA/AR localization, searchable 248-country jurisdiction selector,
 * active regulatory profile rendering, dynamic privacy/legal modals, international phone DDI,
 * scroll choreography, executive dossiers & WhatsApp concierge.
 */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5511999998400';
  const STORAGE_KEY = 'valmont_lang';
  const DICT = window.VALMONT_I18N || {};
  const LANG_META = window.VALMONT_LANG_META || {
    pt: { code: 'pt', short: 'PT', native: 'Português', htmlLang: 'pt-BR', dir: 'ltr' },
    en: { code: 'en', short: 'EN', native: 'English', htmlLang: 'en-US', dir: 'ltr' },
    es: { code: 'es', short: 'ES', native: 'Español', htmlLang: 'es-ES', dir: 'ltr' }
  };
  const SUPPORTED_LANGS = window.VALMONT_SUPPORTED_LANGS || ['pt', 'en', 'es'];

  const getEngine = () => window.VALMONT_ENGINE;

  /* ==========================================================================
     DOM REFERENCES
     ========================================================================== */
  const body = document.body;
  const preloader = document.getElementById('preloader');
  const header = document.getElementById('site-header');
  const floatingWhatsapp = document.getElementById('floating-whatsapp');
  const whatsappDirectBtn = document.getElementById('whatsapp-direct-btn');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const sections = document.querySelectorAll('main section[id]');
  const langSelects = document.querySelectorAll('[data-lang-select]');

  // Country / Jurisdiction UI elements
  const countryModal = document.getElementById('country-modal');
  const countrySearchInput = document.getElementById('country-search-input');
  const countryListEl = document.getElementById('country-list');
  const countryFilterBtns = document.querySelectorAll('[data-country-filter]');
  const countryOpenTriggers = document.querySelectorAll('[data-open-country-modal]');
  const countryCloseTriggers = document.querySelectorAll('[data-close-country]');
  const activeCountryCodeEls = document.querySelectorAll('[data-active-country-code]');
  const activeCountryCurrEls = document.querySelectorAll('[data-active-country-curr]');

  const jbarCountryName = document.getElementById('jbar-country-name');
  const jbarEndonym = document.getElementById('jbar-endonym');
  const jbarMeta = document.getElementById('jbar-meta');
  const jbarFxBadge = document.getElementById('jbar-fx-badge');
  const jbarMarketStatus = document.getElementById('jbar-market-status');
  const btnSyncFx = document.getElementById('btn-sync-fx');
  const compareModal = document.getElementById('compare-modal');
  const compareCloseTriggers = document.querySelectorAll('[data-close-compare]');
  const compareSelects = [
    document.getElementById('compare-sel-1'),
    document.getElementById('compare-sel-2'),
    document.getElementById('compare-sel-3')
  ];
  const compareTableWrap = document.getElementById('compare-table-wrap');
  const comparePresetBtns = document.querySelectorAll('[data-compare-preset]');
  const langSuggestionBar = document.getElementById('lang-suggestion-bar');
  const langSuggestionText = document.getElementById('lang-suggestion-text');
  const btnAcceptSuggestedLang = document.getElementById('btn-accept-suggested-lang');
  const sanctionBanner = document.getElementById('sanction-alert-banner');
  const sanctionBannerTitle = document.getElementById('sanction-banner-title');
  const sanctionBannerText = document.getElementById('sanction-banner-text');
  const activeRegimePanel = document.getElementById('active-regime-panel');

  // Dynamic list containers
  const heroCitiesEl = document.getElementById('hero-cities');
  const footerOfficesEl = document.getElementById('footer-offices');

  // Mobile drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerCloseTriggers = document.querySelectorAll('[data-close-drawer]');

  // Executive Modal
  const modal = document.getElementById('executive-modal');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalBody = document.getElementById('modal-body');
  const modalCloseTriggers = document.querySelectorAll('[data-close-modal]');

  // Insights filter
  const filterButtons = document.querySelectorAll('.filter-pill[data-filter]');
  const insightCards = document.querySelectorAll('.insight-card');

  // Form
  const contactForm = document.getElementById('exclusive-contact-form');
  const formSuccess = document.getElementById('form-success');
  const formSuccessText = document.getElementById('form-success-text');
  const formProtocol = document.getElementById('form-protocol');
  const formResetBtn = document.getElementById('form-reset-btn');
  const whatsappSummaryLink = document.getElementById('whatsapp-summary-link');
  const phoneInput = document.getElementById('telefone');
  const objectiveSelect = document.getElementById('objetivo');
  const currentYearEl = document.getElementById('current-year');

  let currentLang = 'pt';
  let activeCountryFilter = 'all';
  let pendingSuggestedLang = null;
  let lastFocusedElement = null;
  let activeModalContext = null;
  let lastSubmission = null;
  let countersAnimated = false;

  const getSec = () => window.VALMONT_SECURITY;
  const escapeHtml = (s) =>
    getSec() ? getSec().escapeHtml(s) : String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const sanitizeRichHtml = (html) => (getSec() ? getSec().sanitizeHtmlAllowlist(html) : html);

  /* ==========================================================================
     I18N HELPER & ENGINE (9 LANGUAGES + RTL)
     ========================================================================== */
  const resolveKey = (obj, path) =>
    path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);

  const getDict = (lang = currentLang) => DICT[lang] || DICT.en || DICT.pt;

  const getJ = () => {
    const d = getDict();
    return d.jurisdiction || (DICT.en && DICT.en.jurisdiction) || (DICT.pt && DICT.pt.jurisdiction) || {};
  };

  const getCountryDisplayName = (country) => {
    if (!country) return '';
    const engine = getEngine();
    if (engine && typeof engine.getLocalizedCountryName === 'function') {
      return engine.getLocalizedCountryName(country, currentLang);
    }
    return currentLang === 'pt' ? country.namePt : country.nameEn || country.namePt;
  };

  const detectInitialLang = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').toLowerCase();
      if (SUPPORTED_LANGS.includes(urlLang)) return urlLang;

      const saved = (window.localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
      if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {
      // Ignore storage access errors
    }
    return 'pt';
  };

  const formatMetric = (metric, valueOverride) => {
    const num = valueOverride !== undefined ? valueOverride : metric.value;
    const formatted =
      metric.decimals > 0
        ? num.toFixed(metric.decimals).replace('.', metric.decimalSep || ',')
        : Math.round(num).toString();
    return `${metric.prefix || ''}${formatted}${metric.suffix || ''}`;
  };

  const updateWhatsappLinks = (t) => {
    if (whatsappDirectBtn) {
      whatsappDirectBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        t.common.whatsappDefaultMsg
      )}`;
    }
    if (floatingWhatsapp) {
      floatingWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        t.common.whatsappFloatMsg
      )}`;
    }
  };

  const renderSuccessState = (t) => {
    if (!lastSubmission || !formSuccess || formSuccess.hidden) return;
    const { nome, empresa, objetivo, mensagem, protocolCode } = lastSubmission;
    const objectiveLabel = t.contact.objectives[objetivo] || objetivo;
    const firstName = nome.split(' ')[0];

    if (formSuccessText) {
      formSuccessText.textContent = t.contact.success.buildMessage(firstName, objectiveLabel, empresa);
    }
    if (formProtocol) {
      formProtocol.textContent = `${t.contact.success.protocolPrefix} · ${protocolCode}`;
    }
    if (whatsappSummaryLink) {
      const waText = t.contact.success.buildWhatsappText(
        nome,
        empresa,
        protocolCode,
        objectiveLabel,
        mensagem
      );
      whatsappSummaryLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    }
  };

  const applyLanguage = (lang, { animate = false, persist = true } = {}) => {
    if (!SUPPORTED_LANGS.includes(lang) || !DICT[lang]) return;
    currentLang = lang;
    const t = getDict(lang);
    const meta = LANG_META[lang] || { htmlLang: t.htmlLang || 'en-US', dir: 'ltr' };

    const runUpdate = () => {
      document.documentElement.lang = meta.htmlLang;
      document.documentElement.dir = meta.dir;
      document.title = t.meta.title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', t.meta.description);

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18n);
        if (typeof val === 'string') el.textContent = val;
      });

      document.querySelectorAll('[data-i18n-html]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18nHtml);
        if (typeof val === 'string') el.innerHTML = sanitizeRichHtml(val);
      });

      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18nPlaceholder);
        if (typeof val === 'string') el.setAttribute('placeholder', val);
      });

      document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18nAria);
        if (typeof val === 'string') el.setAttribute('aria-label', val);
      });

      if (heroCitiesEl && Array.isArray(t.hero.cities)) {
        heroCitiesEl.innerHTML = t.hero.cities.map((city) => `<li>${escapeHtml(city)}</li>`).join('');
      }

      if (footerOfficesEl && Array.isArray(t.footer.offices)) {
        footerOfficesEl.innerHTML = t.footer.offices.map((office) => `<li>${escapeHtml(office)}</li>`).join('');
      }

      document.querySelectorAll('[data-metric-index]').forEach((el) => {
        const idx = parseInt(el.dataset.metricIndex, 10);
        const metric = t.about.metrics[idx];
        if (metric) el.textContent = formatMetric(metric);
      });

      langSelects.forEach((sel) => {
        sel.value = lang;
      });

      updateWhatsappLinks(t);

      ['nome', 'email', 'telefone', 'empresa', 'objetivo'].forEach((id) => {
        const err = document.getElementById(`error-${id}`);
        if (err && err.textContent) err.textContent = t.contact.errors[id] || '';
      });

      renderSuccessState(t);
      renderActiveJurisdictionUI();

      if (countryModal?.classList.contains('is-open')) {
        renderCountryList();
      }
      if (compareModal?.classList.contains('is-open')) {
        populateCompareSelects(false);
        renderCompareMatrix();
      }

      if (modal?.classList.contains('is-open') && activeModalContext) {
        if (activeModalContext.type === 'solution') {
          renderSolutionModal(activeModalContext.key, false);
        } else if (activeModalContext.type === 'article') {
          renderArticleModal(activeModalContext.key, false);
        } else if (activeModalContext.type === 'legal') {
          renderLegalModal(activeModalContext.key, false);
        }
      }

      if (persist) {
        try {
          window.localStorage.setItem(STORAGE_KEY, lang);
        } catch (_) {
          // Ignore storage write errors
        }
      }

      document.dispatchEvent(new CustomEvent('valmont:langchange', { detail: { lang } }));
    };

    if (animate) {
      body.classList.add('is-lang-transition');
      setTimeout(() => {
        runUpdate();
        body.classList.remove('is-lang-transition');
      }, 120);
    } else {
      runUpdate();
    }
  };

  langSelects.forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const targetLang = e.target.value;
      if (targetLang && targetLang !== currentLang) {
        applyLanguage(targetLang, { animate: true, persist: true });
      }
    });
  });

  /* ==========================================================================
     GLOBAL JURISDICTION SELECTOR & ACTIVE REGULATORY PROFILE
     ========================================================================== */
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

  const renderActiveJurisdictionUI = () => {
    const engine = getEngine();
    if (!engine) return;
    const regime = engine.getActiveRegime();
    if (!regime) return;
    const c = regime.country;
    const j = getJ();
    const displayName = getCountryDisplayName(c);
    const primaryEndonym = (c.endonyms && c.endonyms[0]) || displayName;

    // Header & Mobile trigger pills
    activeCountryCodeEls.forEach((el) => {
      el.textContent = c.code;
    });
    activeCountryCurrEls.forEach((el) => {
      el.textContent = c.currency;
    });

    // Treasury Active Jurisdiction Bar
    if (jbarCountryName) jbarCountryName.textContent = `${displayName} (${c.code})`;
    if (jbarEndonym) jbarEndonym.textContent = primaryEndonym !== displayName ? primaryEndonym : '';
    if (jbarMeta) {
      const m = regime.macro || {};
      jbarMeta.textContent = `${c.currency} · ${regime.centralBank} · ${m.policyRateLabel || regime.fiu} · ${m.bankingWeek || 'Mon–Fri'}`;
    }
    if (jbarFxBadge) {
      const fx = engine.getFxMeta();
      const rateUsd = engine.convertAmount(1, 'USD', c.currency);
      const dec = engine.getCurrencyMeta(c.currency).decimals;
      const rateStr = c.currency === 'USD' ? '1 USD = 1.00 USD' : `1 USD ≈ ${rateUsd.toFixed(dec === 0 ? 0 : Math.min(dec, 2))} ${c.currency}`;
      jbarFxBadge.textContent = `${fx.source === 'offline-reference' ? (j.fxOffline || 'ISO 4217') : (j.fxLive || 'Live FX')} · ${rateStr}`;
    }
    if (jbarMarketStatus && window.VALMONT_STANDARDS && typeof window.VALMONT_STANDARDS.getBankingSessionStatus === 'function') {
      const sess = window.VALMONT_STANDARDS.getBankingSessionStatus(c.code);
      jbarMarketStatus.textContent = `${sess.status} · ${sess.bankingWeek} · T+1 ${sess.nextSettlementDate}`;
      jbarMarketStatus.classList.toggle('is-weekend', !sess.isBankingDay);
    }

    // Official Language Quick Suggestion Bar
    if (langSuggestionBar && langSuggestionText) {
      const suggested = (c.uiLangs || []).find((l) => SUPPORTED_LANGS.includes(l) && l !== currentLang);
      if (suggested && LANG_META[suggested]) {
        pendingSuggestedLang = suggested;
        langSuggestionText.textContent = `${j.officialLangHint || 'Official language available:'} ${LANG_META[suggested].native} (${LANG_META[suggested].short})`;
        langSuggestionBar.hidden = false;
      } else {
        pendingSuggestedLang = null;
        langSuggestionBar.hidden = true;
      }
    }

    // Sanctions / Limited Recognition / EDD Alert Banner
    if (sanctionBanner && sanctionBannerTitle && sanctionBannerText) {
      const s = regime.sanctions;
      if (s && s.level !== 'standard') {
        sanctionBanner.hidden = false;
        sanctionBanner.classList.toggle('sanction-banner--enhanced', s.level === 'enhanced');
        sanctionBannerTitle.textContent = `${j.sanctionBannerTitle || 'Compliance Alert'}: ${s.label}`;
        sanctionBannerText.textContent = s.reason;
      } else {
        sanctionBanner.hidden = true;
      }
    }

    // Dynamic Phone Input Placeholder based on Country Dial Code
    if (phoneInput && c.dialCode) {
      phoneInput.placeholder = c.code === 'BR' ? '(11) 99999-9999' : `${c.dialCode} 000 000 0000`;
    }

    // Dynamic Privacy Banner & Contact Consent referencing Active Country Privacy Law
    const privacyBannerTitle = document.querySelector('.privacy-banner__title');
    if (privacyBannerTitle) {
      privacyBannerTitle.textContent = `${regime.privacyLaw.name} · ${displayName}`;
    }
    const contactConsentSpan = document.querySelector('[data-i18n-html="compliance.contactConsentHtml"]');
    if (contactConsentSpan) {
      const baseHtml = resolveKey(getDict(), 'compliance.contactConsentHtml');
      if (typeof baseHtml === 'string') {
        contactConsentSpan.innerHTML = sanitizeRichHtml(baseHtml.replace(/LGPD \/ GDPR/g, escapeHtml(regime.privacyLaw.code)));
      }
    }

    // Active Jurisdiction Regulatory Profile Card in #compliance
    if (activeRegimePanel) {
      const caps = (c.capitals && c.capitals.length ? c.capitals.join(' · ') : '—');
      const capEndos = c.capitalEndonyms && c.capitalEndonyms.length ? ` (${c.capitalEndonyms.slice(0, 2).join(' / ')})` : '';
      const langsText = (c.languages && c.languages.length ? c.languages.slice(0, 5).join(', ') : '—') +
        (c.scripts && c.scripts.length ? ` · ${c.scripts.slice(0, 2).join(', ')}` : '');
      const amlFmt = engine.formatMoney(regime.aml.thresholdLocal, c.currency, currentLang);
      const currMeta = engine.getCurrencyMeta(c.currency);

      activeRegimePanel.innerHTML = `
        <div class="active-regime-panel__head">
          <div>
            <span class="eyebrow eyebrow--gold">${escapeHtml(j.profileTitle || 'Active Regulatory Profile')} · Tier ${regime.tier}</span>
            <h3 class="active-regime-panel__title">${escapeHtml(displayName)} <span style="color:#DFC48E;font-size:0.78em;">${primaryEndonym !== displayName ? `· ${escapeHtml(primaryEndonym)}` : ''}</span></h3>
          </div>
          <button type="button" class="btn btn--outline-light btn--compact" data-open-country-modal>${escapeHtml(j.selectorBtnLabel || 'Country / Rules')}</button>
        </div>
        <div class="active-regime-panel__grid">
          <div class="regime-cell"><span>${escapeHtml(j.lblEndonym || 'Endonym')}</span><strong>${escapeHtml((c.endonyms || [displayName]).slice(0, 3).join(' · '))}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblCapital || 'Capital')}</span><strong>${escapeHtml(caps)}${escapeHtml(capEndos)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblLanguages || 'Official Languages')}</span><strong>${escapeHtml(langsText)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblCurrency || 'Currency')}</span><strong>${escapeHtml(c.currency)} (${escapeHtml(currMeta.symbol)} · ${currMeta.decimals} dec · ${escapeHtml(currMeta.name)})</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblCentralBank || 'Central Bank')}</span><strong>${escapeHtml(regime.centralBank)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblRegulator || 'Securities Regulator')}</span><strong>${escapeHtml(regime.securitiesRegulator)} · ${escapeHtml(regime.equities.suitabilityNorm)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblFiu || 'FIU / AML')}</span><strong>${escapeHtml(regime.fiu)} · ${escapeHtml(regime.aml.standard)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblPrivacy || 'Privacy Law')}</span><strong>${escapeHtml(regime.privacyLaw.name)} (${escapeHtml(regime.privacyLaw.consentModel.toUpperCase())})</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblTaxReporting || 'Tax Reporting')}</span><strong>${escapeHtml(regime.taxReporting)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblAmlThreshold || 'AML / EDD Threshold')}</span><strong>${escapeHtml(amlFmt)} · ${escapeHtml(regime.aml.scaProtocol)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblPaymentRails || 'Payment Rails')}</span><strong>${escapeHtml(regime.paymentRails.instant.name)} · ${escapeHtml(regime.paymentRails.bankClearing.name)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblCreditLaw || 'Credit & Usury Cap')}</span><strong>${escapeHtml(regime.credit.effectiveRateLabel)} · Max ${(regime.credit.usuryCapAnnualPct * 100).toFixed(1)}% · DTI ${Math.round(regime.credit.maxDtiRatio * 100)}%</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblExchange || 'Exchange & Clearing')}</span><strong>${escapeHtml(regime.equities.exchange)} · ${escapeHtml(regime.equities.settlementCycle)} · ${escapeHtml(regime.equities.benchmarkName)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblSanctions || 'FATF / Sanctions')}</span><strong style="color:${regime.sanctions.level === 'standard' ? '#9DD6B2' : regime.sanctions.level === 'enhanced' ? '#DFC48E' : '#F6A6A6'}">${escapeHtml(regime.sanctions.label)}</strong></div>
          <div class="regime-cell"><span>Tax ID (KYC)</span><strong>${escapeHtml(regime.taxId.label)} (${escapeHtml(regime.taxId.example)})</strong></div>
          <div class="regime-cell"><span>DDI / ISO / Bloc</span><strong>${escapeHtml(c.dialCode)} · ${escapeHtml(c.code)} / ${escapeHtml(c.iso3)} · ${escapeHtml(c.bloc)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblDepositGuarantee || 'Deposit & Investor Guarantee')}</span><strong>${escapeHtml((regime.macro && regime.macro.depositInsurance) || '—')}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblPolicyFx || 'Policy Rate & FX Regime')}</span><strong>${escapeHtml((regime.macro && regime.macro.policyRateLabel) || '—')} · ${escapeHtml((regime.macro && regime.macro.fxRegime) || '—')}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblFiscalWeek || 'Fiscal Year & Banking Week')}</span><strong>${escapeHtml((regime.macro && regime.macro.fiscalYear) || 'Jan–Dec')} · ${escapeHtml((regime.macro && regime.macro.bankingWeek) || 'Mon–Fri')}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblCgtWht || 'Capital Gains / Dividend WHT')}</span><strong>CGT ${((regime.equities.capitalGainsTaxPct || 0) * 100).toFixed(1)}% · WHT ${((regime.equities.dividendWhtPct || 0) * 100).toFixed(1)}% · ${escapeHtml(regime.equities.exchangeFeeLabel)}</strong></div>
          ${window.VALMONT_STANDARDS ? `<div class="regime-cell"><span>${escapeHtml(j.carfLabel || 'OECD CARF · CRS 2.0 · MiCA')}</span><strong>${escapeHtml(window.VALMONT_STANDARDS.getCarfStatus(c.code).code)}</strong></div>
          <div class="regime-cell"><span>${escapeHtml(j.lblT1Bis || 'T+1 Settlement & BIS Corridors')}</span><strong>${escapeHtml(window.VALMONT_STANDARDS.getSettlementTransition(c.code).badge)} · ${escapeHtml(window.VALMONT_STANDARDS.getCorridorEligibilityLabel(c.code))}</strong></div>` : ''}
        </div>
      `;
    }
  };

  const renderCountryList = () => {
    const engine = getEngine();
    if (!engine || !countryListEl) return;
    const j = getJ();
    const activeCode = engine.getActiveCountryCode();
    const query = countrySearchInput?.value || '';
    const matches = engine.searchJurisdictions(query, activeCountryFilter, currentLang);

    if (!matches.length) {
      countryListEl.innerHTML = `<p class="modal__prose" style="grid-column:1/-1;text-align:center;padding:1.5rem 0;">—</p>`;
      return;
    }

    countryListEl.innerHTML = matches
      .map((item) => {
        const displayName = getCountryDisplayName(item);
        const endonym = (item.endonyms && item.endonyms[0]) || '';
        const cap = (item.capitals && item.capitals[0]) || '—';
        const langs = (item.languages || []).slice(0, 3).join(', ');
        const reg = engine.getRegime(item.code);
        const statusLabel =
          item.status === 'sovereign'
            ? j.statusSovereign || 'Sovereign'
            : item.status === 'territory'
            ? j.statusTerritory || 'Territory'
            : j.statusLimited || 'Limited';
        const selected = item.code === activeCode;
        const warnHtml =
          reg && reg.sanctions.level !== 'standard'
            ? `<span class="country-item__warn">${escapeHtml(reg.sanctions.label)}</span>`
            : '';

        return `
          <button type="button" class="country-item ${selected ? 'is-selected' : ''}" data-select-country="${escapeHtml(item.code)}" role="option" aria-selected="${selected}">
            <div class="country-item__top">
              <span class="country-item__name">${escapeHtml(displayName)}</span>
              <span class="country-item__badges">
                <span class="country-item__code">${escapeHtml(item.code)}</span>
                <span class="country-item__curr">${escapeHtml(item.currency)}</span>
              </span>
            </div>
            ${endonym && endonym !== displayName ? `<span class="country-item__endonym">${escapeHtml(endonym)}</span>` : ''}
            <span class="country-item__meta">${escapeHtml(cap)} · ${escapeHtml(langs || '—')} · ${escapeHtml(statusLabel)}</span>
            ${warnHtml}
          </button>`;
      })
      .join('');
  };

  const lockBodyIfAnyModal = () => {
    const anyOpen =
      countryModal?.classList.contains('is-open') ||
      compareModal?.classList.contains('is-open') ||
      modal?.classList.contains('is-open') ||
      mobileDrawer?.classList.contains('is-open') ||
      document.getElementById('charge-modal')?.classList.contains('is-open') ||
      document.getElementById('checkout-modal')?.classList.contains('is-open');
    body.classList.toggle('is-locked', Boolean(anyOpen));
  };

  /* ==========================================================================
     MULTI-JURISDICTION COMPARISON MATRIX MODAL (SIDE-BY-SIDE 2–3 COUNTRIES)
     ========================================================================== */
  const populateCompareSelects = (resetDefaults = false) => {
    const engine = getEngine();
    if (!engine) return;
    const active = engine.getActiveCountryCode();
    const list = engine.getAllJurisdictions();
    const optsHtml = list
      .map((item) => `<option value="${escapeHtml(item.code)}">${escapeHtml(getCountryDisplayName(item))} (${escapeHtml(item.code)} · ${escapeHtml(item.currency)})</option>`)
      .join('');
    const defaults = [active, active === 'CH' ? 'US' : 'CH', active === 'SG' ? 'GB' : 'SG'];
    compareSelects.forEach((sel, idx) => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = optsHtml;
      sel.value = !resetDefaults && prev ? prev : defaults[idx];
    });
  };

  const renderCompareMatrix = () => {
    const std = window.VALMONT_STANDARDS;
    const engine = getEngine();
    if (!std || !engine || !compareTableWrap || typeof std.compareJurisdictions !== 'function') return;
    const codes = compareSelects.map((s) => s?.value).filter(Boolean);
    const items = std.compareJurisdictions(codes);
    if (!items.length) return;
    const j = getJ();
    const activeCode = engine.getActiveCountryCode();

    const rows = [
      { label: j.lblCurrency || 'Currency', get: (x) => `${x.currency} (1 USD ≈ ${x.fxPerUsd.toFixed(x.fxPerUsd >= 100 ? 0 : 2)})` },
      { label: j.lblCentralBank || 'Central Bank', get: (x) => `${x.centralBank} · ${x.policyRate}` },
      { label: j.lblFiscalWeek || 'Fiscal Year & Week', get: (x) => `${x.fiscalYear} · ${x.bankingWeek}` },
      { label: j.lblPaymentRails || 'Instant Rail & Fee', get: (x) => x.instantRail },
      { label: j.lblCreditLaw || 'Credit Cap & DTI', get: (x) => x.creditCap },
      { label: j.lblExchange || 'Exchange & T+1', get: (x) => x.exchange },
      { label: j.lblCgtWht || 'CGT & Dividend WHT', get: (x) => x.cgtWht },
      { label: j.lblDepositGuarantee || 'Deposit Guarantee', get: (x) => x.depositInsurance },
      { label: j.carfLabel || 'CARF · CRS 2.0', get: (x) => x.carf },
      { label: j.lblT1Bis || 'BIS Corridors', get: (x) => x.corridors },
      { label: j.lblPrivacy || 'Privacy Law', get: (x) => x.privacy },
      { label: j.lblSanctions || 'FATF / Sanctions', get: (x) => x.sanctions.label }
    ];

    compareTableWrap.innerHTML = `
      <table class="ledger-table compare-table">
        <thead>
          <tr>
            <th>${escapeHtml(j.compareMetricCol || 'Regulatory Dimension')}</th>
            ${items
              .map(
                (x) => `
                <th>
                  <div class="compare-col-head">
                    <strong>${escapeHtml(getCountryDisplayName(x.country))} (${escapeHtml(x.code)})</strong>
                    <span class="iso-code">Tier ${x.tier} · ${escapeHtml(x.currency)}</span>
                    <button type="button" class="row-btn ${x.code === activeCode ? '' : 'row-btn--gold'}" data-activate-compare="${escapeHtml(x.code)}" ${x.code === activeCode ? 'disabled' : ''}>
                      ${escapeHtml(x.code === activeCode ? (j.activeLabel || 'Active') : (j.activateBtn || 'Activate'))}
                    </button>
                  </div>
                </th>`
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (r) => `
              <tr>
                <td><strong>${escapeHtml(r.label)}</strong></td>
                ${items.map((x) => `<td>${escapeHtml(r.get(x))}</td>`).join('')}
              </tr>`
            )
            .join('')}
        </tbody>
      </table>`;
  };

  const openCompareModal = () => {
    if (!compareModal) return;
    lastFocusedElement = document.activeElement;
    populateCompareSelects(true);
    renderCompareMatrix();
    compareModal.classList.add('is-open');
    compareModal.setAttribute('aria-hidden', 'false');
    lockBodyIfAnyModal();
  };

  const closeCompareModal = () => {
    if (!compareModal) return;
    if (compareModal.contains(document.activeElement)) document.activeElement.blur();
    compareModal.classList.remove('is-open');
    compareModal.setAttribute('aria-hidden', 'true');
    lockBodyIfAnyModal();
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  compareCloseTriggers.forEach((el) => el.addEventListener('click', closeCompareModal));
  compareSelects.forEach((sel) => sel?.addEventListener('change', renderCompareMatrix));
  comparePresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pair = (btn.dataset.comparePreset || '').split(',').map((s) => s.trim()).filter(Boolean);
      pair.forEach((code, i) => {
        if (compareSelects[i]) compareSelects[i].value = code;
      });
      renderCompareMatrix();
    });
  });

  compareTableWrap?.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-activate-compare]');
    if (!actBtn) return;
    const engine = getEngine();
    const code = actBtn.dataset.activateCompare;
    if (engine && code) {
      engine.setActiveCountry(code);
      closeCompareModal();
      const c = engine.getJurisdiction(code);
      showToast(`${getJ().toastCountryChanged || 'Rules updated:'} ${getCountryDisplayName(c)} (${c.currency})`);
    }
  });

  btnSyncFx?.addEventListener('click', async () => {
    const engine = getEngine();
    if (!engine || typeof engine.syncLiveFxRates !== 'function') return;
    btnSyncFx.disabled = true;
    try {
      const ok = await engine.syncLiveFxRates();
      renderActiveJurisdictionUI();
      showToast(ok ? (getJ().fxLive || 'Live FX synced') : (getJ().fxOffline || 'ISO 4217 reference FX active'));
    } finally {
      btnSyncFx.disabled = false;
    }
  });

  const openCountryModal = () => {
    if (!countryModal) return;
    lastFocusedElement = document.activeElement;
    renderCountryList();
    countryModal.classList.add('is-open');
    countryModal.setAttribute('aria-hidden', 'false');
    lockBodyIfAnyModal();
    setTimeout(() => countrySearchInput?.focus(), 60);
  };

  const closeCountryModal = () => {
    if (!countryModal) return;
    if (countryModal.contains(document.activeElement)) document.activeElement.blur();
    countryModal.classList.remove('is-open');
    countryModal.setAttribute('aria-hidden', 'true');
    lockBodyIfAnyModal();
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-country-modal]')) {
      e.preventDefault();
      if (mobileDrawer?.classList.contains('is-open')) closeDrawer();
      openCountryModal();
      return;
    }
    if (e.target.closest('[data-open-compare-modal]')) {
      e.preventDefault();
      if (mobileDrawer?.classList.contains('is-open')) closeDrawer();
      openCompareModal();
    }
  });

  countryCloseTriggers.forEach((el) => el.addEventListener('click', closeCountryModal));

  countrySearchInput?.addEventListener('input', renderCountryList);

  countryFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCountryFilter = btn.dataset.countryFilter || 'all';
      countryFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderCountryList();
    });
  });

  countryListEl?.addEventListener('click', (e) => {
    const itemBtn = e.target.closest('[data-select-country]');
    if (!itemBtn) return;
    const engine = getEngine();
    if (!engine) return;
    const code = itemBtn.dataset.selectCountry;
    const regime = engine.setActiveCountry(code);
    closeCountryModal();
    if (regime) {
      renderActiveJurisdictionUI();
      const j = getJ();
      showToast(`${j.toastCountryChanged || 'Rules updated for:'} ${getCountryDisplayName(regime.country)} (${regime.country.currency})`);
    }
  });

  btnAcceptSuggestedLang?.addEventListener('click', () => {
    if (pendingSuggestedLang) {
      applyLanguage(pendingSuggestedLang, { animate: true, persist: true });
    }
  });

  document.addEventListener('valmont:countrychange', renderActiveJurisdictionUI);
  document.addEventListener('valmont:fxupdated', renderActiveJurisdictionUI);

  /* ==========================================================================
     INITIALIZATION & PRELOADER
     ========================================================================== */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  applyLanguage(detectInitialLang(), { animate: false, persist: false });

  const finishPreloader = () => {
    if (preloader && !preloader.classList.contains('is-hidden')) {
      preloader.classList.add('is-hidden');
    }
    body.classList.add('is-ready');
  };

  if (document.readyState === 'complete') {
    setTimeout(finishPreloader, 240);
  } else {
    window.addEventListener('load', () => setTimeout(finishPreloader, 280), { once: true });
    setTimeout(finishPreloader, 1200);
  }

  /* ==========================================================================
     HEADER GLASS TRANSITION, FLOATING WHATSAPP & ACTIVE SECTION SPY
     ========================================================================== */
  const handleScroll = () => {
    const scrollY = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', scrollY > 40);
    if (floatingWhatsapp) floatingWhatsapp.classList.toggle('is-visible', scrollY > 480);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.section === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ==========================================================================
     SCROLL REVEAL CHOREOGRAPHY & SUBTLE INSTITUTIONAL COUNTERS
     ========================================================================== */
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    revealElements.forEach((el) => {
      const parentGrid = el.closest('.solutions__grid, .insights__grid');
      if (parentGrid) {
        const siblings = Array.from(parentGrid.children);
        const pos = siblings.indexOf(el);
        if (pos >= 0) el.style.transitionDelay = `${(pos % 3) * 90}ms`;
      }
      revealObserver.observe(el);
    });
  }

  const counters = document.querySelectorAll('[data-metric-index]');
  const animateCounter = (el) => {
    const idx = parseInt(el.dataset.metricIndex, 10);
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const metric = getDict().about.metrics[idx];
      if (!metric) return;
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatMetric(metric, metric.value * eased);
      if (progress < 1) requestAnimationFrame(step);
      else countersAnimated = true;
    };
    requestAnimationFrame(step);
  };

  if (!prefersReducedMotion && 'IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !countersAnimated) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ==========================================================================
     MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const openDrawer = () => {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuToggle?.setAttribute('aria-expanded', 'true');
    lockBodyIfAnyModal();
  };

  const closeDrawer = () => {
    if (!mobileDrawer) return;
    if (mobileDrawer.contains(document.activeElement)) document.activeElement.blur();
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    lockBodyIfAnyModal();
  };

  menuToggle?.addEventListener('click', openDrawer);
  drawerCloseTriggers.forEach((btn) => btn.addEventListener('click', closeDrawer));

  /* ==========================================================================
     EXECUTIVE MODAL (SOLUTIONS, INSIGHTS & DYNAMIC JURISDICTION LEGAL DOCS)
     ========================================================================== */
  const openModal = (eyebrow, htmlContent, shouldFocus = true) => {
    if (!modal || !modalBody || !modalEyebrow) return;
    if (shouldFocus) lastFocusedElement = document.activeElement;
    modalEyebrow.textContent = eyebrow;
    modalBody.innerHTML = htmlContent;
    modalBody.scrollTop = 0;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    lockBodyIfAnyModal();

    if (shouldFocus) {
      const closeBtn = modal.querySelector('[data-close-modal].icon-close');
      setTimeout(() => closeBtn?.focus(), 60);
    }
  };

  const closeModal = () => {
    if (!modal) return;
    if (modal.contains(document.activeElement)) document.activeElement.blur();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    activeModalContext = null;
    lockBodyIfAnyModal();
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  const renderSolutionModal = (key, shouldFocus = true) => {
    const t = getDict();
    const data = t.solutions.items[key];
    if (!data) return;

    activeModalContext = { type: 'solution', key };
    const listHtml = data.deliverables.map((item) => `<li>${item}</li>`).join('');
    const html = `
      <h3 class="modal__title" id="modal-title">${data.title}</h3>
      <p class="modal__lead">${data.lead}</p>
      <p class="modal__prose">${data.body}</p>
      <h4 class="modal__list-title">${t.solutions.modalScopeTitle}</h4>
      <ul class="modal__list">${listHtml}</ul>
      <div class="modal__cta">
        <p class="modal__cta-note">${t.solutions.modalNote}</p>
        <button type="button" class="btn btn--primary" data-schedule-objective="${data.objectiveValue}">
          <span>${t.solutions.modalCta}</span>
        </button>
      </div>
    `;
    openModal(data.eyebrow, html, shouldFocus);
  };

  const renderArticleModal = (key, shouldFocus = true) => {
    const t = getDict();
    const article = t.insights.articles[key];
    if (!article) return;

    activeModalContext = { type: 'article', key };
    const paragraphsHtml = article.paragraphs.map((p) => `<p class="modal__prose">${p}</p>`).join('');
    const takeawaysHtml = article.takeaways.map((item) => `<li>${item}</li>`).join('');

    const html = `
      <h3 class="modal__title" id="modal-title">${article.title}</h3>
      <div class="modal__meta">${article.meta}</div>
      <p class="modal__lead">${article.lead}</p>
      ${paragraphsHtml}
      <h4 class="modal__list-title">${t.insights.modalTakeawaysTitle}</h4>
      <ul class="modal__list">${takeawaysHtml}</ul>
      <div class="modal__cta">
        <p class="modal__cta-note">${t.insights.modalNote}</p>
        <button type="button" class="btn btn--primary" data-schedule-objective="Inteligência de Mercado">
          <span>${t.insights.modalCta}</span>
        </button>
      </div>
    `;
    openModal(article.eyebrow, html, shouldFocus);
  };

  const renderLegalModal = (key, shouldFocus = true) => {
    const t = getDict();
    const doc = t.compliance && t.compliance.legalDocs && t.compliance.legalDocs[key];
    if (!doc) return;
    const engine = getEngine();
    const regime = engine ? engine.getActiveRegime() : null;

    activeModalContext = { type: 'legal', key };
    const countrySummary = regime
      ? `<p class="modal__prose" style="padding:0.9rem;border:1px solid rgba(197,164,103,0.35);background:rgba(197,164,103,0.07);">
          <strong>${escapeHtml(getCountryDisplayName(regime.country))} (${escapeHtml(regime.country.code)})</strong> ·
          ${escapeHtml(regime.centralBank)} · ${escapeHtml(regime.securitiesRegulator)} · ${escapeHtml(regime.fiu)} ·
          ${escapeHtml(regime.privacyLaw.name)} · ${escapeHtml(regime.taxReporting)}
        </p>`
      : '';
    const sectionsHtml = doc.sections.map((s) => `<p class="modal__prose">${s}</p>`).join('');
    const html = `
      <h3 class="modal__title" id="modal-title">${doc.title}</h3>
      <p class="modal__lead">${doc.lead}</p>
      ${countrySummary}
      ${sectionsHtml}
    `;
    const eyebrow = regime ? `${regime.privacyLaw.code} · ${regime.fiu} · ${regime.country.code}` : doc.eyebrow;
    openModal(eyebrow, html, shouldFocus);
  };

  modalCloseTriggers.forEach((el) => el.addEventListener('click', closeModal));

  document.addEventListener('click', (event) => {
    const legalTrigger = event.target.closest('[data-open-legal]');
    if (!legalTrigger) return;
    event.preventDefault();
    renderLegalModal(legalTrigger.dataset.openLegal, true);
  });

  // Discreet Adaptive Privacy Banner Controller
  const privacyBanner = document.getElementById('privacy-banner');
  const privacyEssentialBtn = document.getElementById('privacy-essential-btn');
  const privacyAcceptBtn = document.getElementById('privacy-accept-btn');
  const reopenPrivacyBtn = document.getElementById('reopen-privacy-banner');
  const PRIVACY_KEY = 'valmont_privacy_consent';

  const hidePrivacyBanner = (choice) => {
    if (privacyBanner) privacyBanner.hidden = true;
    try {
      window.localStorage.setItem(PRIVACY_KEY, choice);
    } catch (_) {
      // Ignore
    }
  };

  try {
    if (privacyBanner && !window.localStorage.getItem(PRIVACY_KEY)) {
      setTimeout(() => {
        privacyBanner.hidden = false;
      }, 900);
    }
  } catch (_) {
    // Ignore
  }

  privacyEssentialBtn?.addEventListener('click', () => hidePrivacyBanner('essential'));
  privacyAcceptBtn?.addEventListener('click', () => hidePrivacyBanner('accepted'));
  reopenPrivacyBtn?.addEventListener('click', () => {
    if (privacyBanner) privacyBanner.hidden = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (compareModal?.classList.contains('is-open')) closeCompareModal();
      if (countryModal?.classList.contains('is-open')) closeCountryModal();
      if (modal?.classList.contains('is-open')) closeModal();
      if (mobileDrawer?.classList.contains('is-open')) closeDrawer();
    }
  });

  document.querySelectorAll('[data-open-solution]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      renderSolutionModal(trigger.dataset.openSolution, true);
    });
  });

  document.querySelectorAll('[data-open-article]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      renderArticleModal(trigger.dataset.openArticle, true);
    });
  });

  modalBody?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-schedule-objective]');
    if (!btn) return;
    const objective = btn.dataset.scheduleObjective;
    closeModal();

    if (objectiveSelect && objective) objectiveSelect.value = objective;
    document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => document.getElementById('nome')?.focus(), 650);
  });

  /* ==========================================================================
     INSIGHTS CATEGORY FILTERING
     ========================================================================== */
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;
      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      insightCards.forEach((card) => {
        const match = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ==========================================================================
     INTERNATIONAL PHONE FORMATTING & EXCLUSIVE CONTACT FORM VALIDATION
     ========================================================================== */
  const formatBrazilianPhone = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits.length ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  phoneInput?.addEventListener('input', (event) => {
    const engine = getEngine();
    const activeCode = engine ? engine.getActiveCountryCode() : 'BR';
    const value = event.target.value;
    if (activeCode === 'BR' && !value.trim().startsWith('+')) {
      event.target.value = formatBrazilianPhone(value);
    }
  });

  phoneInput?.addEventListener('focus', () => {
    const engine = getEngine();
    if (!engine || !phoneInput) return;
    const active = engine.getJurisdiction();
    if (active && active.code !== 'BR' && !phoneInput.value.trim()) {
      phoneInput.value = `${active.dialCode} `;
    }
  });

  const setFieldError = (fieldId, message) => {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (field) field.classList.toggle('is-invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message || '';
  };

  const validateForm = () => {
    const t = getDict();
    let valid = true;
    const nome = document.getElementById('nome')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const telefone = document.getElementById('telefone')?.value.trim() || '';
    const empresa = document.getElementById('empresa')?.value.trim() || '';
    const objetivo = objectiveSelect?.value || '';

    if (nome.length < 3) {
      setFieldError('nome', t.contact.errors.nome);
      valid = false;
    } else setFieldError('nome', '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setFieldError('email', t.contact.errors.email);
      valid = false;
    } else setFieldError('email', '');

    if (telefone.replace(/\D/g, '').length < 8) {
      setFieldError('telefone', t.contact.errors.telefone);
      valid = false;
    } else setFieldError('telefone', '');

    if (empresa.length < 2) {
      setFieldError('empresa', t.contact.errors.empresa);
      valid = false;
    } else setFieldError('empresa', '');

    if (!objetivo) {
      setFieldError('objetivo', t.contact.errors.objetivo);
      valid = false;
    } else setFieldError('objetivo', '');

    const consentCheckbox = document.getElementById('consent-lgpd');
    const consentErr = document.getElementById('error-consent');
    if (consentCheckbox && !consentCheckbox.checked) {
      if (consentErr) consentErr.textContent = t.compliance?.contactConsentError || '';
      valid = false;
    } else if (consentErr) {
      consentErr.textContent = '';
    }

    return valid;
  };

  document.getElementById('consent-lgpd')?.addEventListener('change', () => {
    const consentErr = document.getElementById('error-consent');
    if (consentErr) consentErr.textContent = '';
  });

  ['nome', 'email', 'telefone', 'empresa', 'objetivo'].forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener('input', () => setFieldError(id, ''));
    el?.addEventListener('change', () => setFieldError(id, ''));
  });

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const t = getDict();
    const sec = getSec();
    const clean = (v, max) => (sec ? sec.sanitizeText(v, max) : String(v || '').trim().slice(0, max));
    const nome = clean(document.getElementById('nome').value, 120);
    const empresa = clean(document.getElementById('empresa').value, 120);
    const objetivo = clean(objectiveSelect.value, 80);
    const mensagem = clean(document.getElementById('mensagem').value, 600);
    const rnd = sec ? sec.secureRandomInt(1000, 9999) : Math.floor(1000 + Math.random() * 9000);
    const protocolCode = `VP-${new Date().getFullYear()}-${String(rnd)}`;

    lastSubmission = { nome, empresa, objetivo, mensagem, protocolCode };
    contactForm.hidden = true;
    if (formSuccess) formSuccess.hidden = false;
    renderSuccessState(t);
  });

  formResetBtn?.addEventListener('click', () => {
    lastSubmission = null;
    contactForm?.reset();
    if (contactForm) contactForm.hidden = false;
    if (formSuccess) formSuccess.hidden = true;
    document.getElementById('nome')?.focus();
  });
})();
