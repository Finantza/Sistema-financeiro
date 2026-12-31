/**
 * VALMONT PRIVATE — Institutional Experience & Multilingual Controller
 * Manages PT/EN/ES localization, cinematic scroll choreography, executive
 * modals (dossiers & articles), category filters, form validation & WhatsApp desk.
 */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5511999998400';
  const STORAGE_KEY = 'valmont_lang';
  const SUPPORTED_LANGS = ['pt', 'en', 'es'];
  const DICT = window.VALMONT_I18N || {};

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
  const langButtons = document.querySelectorAll('.lang-switcher__btn[data-lang]');

  // Dynamic list containers
  const heroCitiesEl = document.getElementById('hero-cities');
  const footerOfficesEl = document.getElementById('footer-offices');

  // Mobile drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerCloseTriggers = document.querySelectorAll('[data-close-drawer]');

  // Modal
  const modal = document.getElementById('executive-modal');
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalBody = document.getElementById('modal-body');
  const modalCloseTriggers = document.querySelectorAll('[data-close-modal]');

  // Insights filter
  const filterButtons = document.querySelectorAll('.filter-pill');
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
  let lastFocusedElement = null;
  let activeModalContext = null; // { type: 'solution' | 'article', key: string }
  let lastSubmission = null; // preserves confirmation rendering if user switches lang
  let countersAnimated = false;

  /* ==========================================================================
     I18N HELPER & ENGINE
     ========================================================================== */
  const resolveKey = (obj, path) =>
    path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);

  const getDict = (lang = currentLang) => DICT[lang] || DICT.pt;

  const detectInitialLang = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').toLowerCase();
      if (SUPPORTED_LANGS.includes(urlLang)) return urlLang;

      const saved = (window.localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
      if (SUPPORTED_LANGS.includes(saved)) return saved;
    } catch (_) {
      // Ignore storage access errors in restricted contexts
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

    const runUpdate = () => {
      // Document metadata
      document.documentElement.lang = t.htmlLang;
      document.title = t.meta.title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', t.meta.description);

      // Text nodes
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18n);
        if (typeof val === 'string') el.textContent = val;
      });

      // Rich HTML nodes
      document.querySelectorAll('[data-i18n-html]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18nHtml);
        if (typeof val === 'string') el.innerHTML = val;
      });

      // Placeholders
      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18nPlaceholder);
        if (typeof val === 'string') el.setAttribute('placeholder', val);
      });

      // ARIA labels
      document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
        const val = resolveKey(t, el.dataset.i18nAria);
        if (typeof val === 'string') el.setAttribute('aria-label', val);
      });

      // Hero cities list
      if (heroCitiesEl && Array.isArray(t.hero.cities)) {
        heroCitiesEl.innerHTML = t.hero.cities.map((city) => `<li>${city}</li>`).join('');
      }

      // Footer offices list
      if (footerOfficesEl && Array.isArray(t.footer.offices)) {
        footerOfficesEl.innerHTML = t.footer.offices.map((office) => `<li>${office}</li>`).join('');
      }

      // Update metric values formatting according to locale
      document.querySelectorAll('[data-metric-index]').forEach((el) => {
        const idx = parseInt(el.dataset.metricIndex, 10);
        const metric = t.about.metrics[idx];
        if (metric) {
          el.textContent = formatMetric(metric);
        }
      });

      // Update language switcher buttons
      langButtons.forEach((btn) => {
        const active = btn.dataset.lang === lang;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      // Update WhatsApp links
      updateWhatsappLinks(t);

      // Clear active inline form validation messages so they re-render cleanly if triggered
      ['nome', 'email', 'telefone', 'empresa', 'objetivo'].forEach((id) => {
        const err = document.getElementById(`error-${id}`);
        if (err && err.textContent) {
          err.textContent = t.contact.errors[id] || '';
        }
      });

      // Re-render form confirmation state if visible
      renderSuccessState(t);

      // Re-render open executive modal if visible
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
      }, 140);
    } else {
      runUpdate();
    }
  };

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLang = btn.dataset.lang;
      if (targetLang && targetLang !== currentLang) {
        applyLanguage(targetLang, { animate: true, persist: true });
      }
    });
  });

  /* ==========================================================================
     INITIALIZATION & PRELOADER
     ========================================================================== */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // Apply initial language before preloader lifts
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
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 40);
    }
    if (floatingWhatsapp) {
      floatingWhatsapp.classList.toggle('is-visible', scrollY > 480);
    }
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
        if (pos >= 0) {
          el.style.transitionDelay = `${(pos % 3) * 90}ms`;
        }
      }
      revealObserver.observe(el);
    });
  }

  // Locale-aware Animated Counters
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
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        countersAnimated = true;
      }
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
    body.classList.add('is-locked');
  };

  const closeDrawer = () => {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    if (!modal?.classList.contains('is-open')) {
      body.classList.remove('is-locked');
    }
  };

  menuToggle?.addEventListener('click', openDrawer);
  drawerCloseTriggers.forEach((btn) => btn.addEventListener('click', closeDrawer));

  /* ==========================================================================
     EXECUTIVE MODAL (SOLUTIONS DOSSIER & INSIGHTS READER)
     ========================================================================== */
  const openModal = (eyebrow, htmlContent, shouldFocus = true) => {
    if (!modal || !modalBody || !modalEyebrow) return;
    if (shouldFocus) {
      lastFocusedElement = document.activeElement;
    }
    modalEyebrow.textContent = eyebrow;
    modalBody.innerHTML = htmlContent;
    modalBody.scrollTop = 0;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('is-locked');

    if (shouldFocus) {
      const closeBtn = modal.querySelector('[data-close-modal].icon-close');
      setTimeout(() => closeBtn?.focus(), 60);
    }
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    activeModalContext = null;
    if (!mobileDrawer?.classList.contains('is-open')) {
      body.classList.remove('is-locked');
    }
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
    const paragraphsHtml = article.paragraphs
      .map((p) => `<p class="modal__prose">${p}</p>`)
      .join('');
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

    activeModalContext = { type: 'legal', key };
    const sectionsHtml = doc.sections.map((s) => `<p class="modal__prose">${s}</p>`).join('');
    const html = `
      <h3 class="modal__title" id="modal-title">${doc.title}</h3>
      <p class="modal__lead">${doc.lead}</p>
      ${sectionsHtml}
    `;
    openModal(doc.eyebrow, html, shouldFocus);
  };

  modalCloseTriggers.forEach((el) => el.addEventListener('click', closeModal));

  // Delegated Legal Document modal triggers (footer, contact consent, privacy banner)
  document.addEventListener('click', (event) => {
    const legalTrigger = event.target.closest('[data-open-legal]');
    if (!legalTrigger) return;
    event.preventDefault();
    renderLegalModal(legalTrigger.dataset.openLegal, true);
  });

  // Discreet LGPD / GDPR Privacy Banner Controller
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
      // Ignore storage write errors
    }
  };

  try {
    if (privacyBanner && !window.localStorage.getItem(PRIVACY_KEY)) {
      setTimeout(() => {
        privacyBanner.hidden = false;
      }, 900);
    }
  } catch (_) {
    // Ignore storage read errors
  }

  privacyEssentialBtn?.addEventListener('click', () => hidePrivacyBanner('essential'));
  privacyAcceptBtn?.addEventListener('click', () => hidePrivacyBanner('accepted'));
  reopenPrivacyBtn?.addEventListener('click', () => {
    if (privacyBanner) privacyBanner.hidden = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (modal?.classList.contains('is-open')) closeModal();
      if (mobileDrawer?.classList.contains('is-open')) closeDrawer();
    }
  });

  // Solution Dossier triggers
  document.querySelectorAll('[data-open-solution]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      renderSolutionModal(trigger.dataset.openSolution, true);
    });
  });

  // Editorial Article Reader triggers
  document.querySelectorAll('[data-open-article]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      renderArticleModal(trigger.dataset.openArticle, true);
    });
  });

  // Delegated CTA inside Modal -> pre-fill Contact Form and scroll smoothly
  modalBody?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-schedule-objective]');
    if (!btn) return;
    const objective = btn.dataset.scheduleObjective;
    closeModal();

    if (objectiveSelect && objective) {
      objectiveSelect.value = objective;
    }

    const contactSection = document.getElementById('contato');
    contactSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
     PHONE FORMATTING & EXCLUSIVE CONTACT FORM VALIDATION
     ========================================================================== */
  const formatBrazilianPhone = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits.length ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  phoneInput?.addEventListener('input', (event) => {
    const value = event.target.value;
    // Apply BR mask in Portuguese mode (unless user enters international '+' format)
    if (currentLang === 'pt' && !value.trim().startsWith('+')) {
      event.target.value = formatBrazilianPhone(value);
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
    } else {
      setFieldError('nome', '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      setFieldError('email', t.contact.errors.email);
      valid = false;
    } else {
      setFieldError('email', '');
    }

    const phoneDigits = telefone.replace(/\D/g, '');
    if (phoneDigits.length < 8) {
      setFieldError('telefone', t.contact.errors.telefone);
      valid = false;
    } else {
      setFieldError('telefone', '');
    }

    if (empresa.length < 2) {
      setFieldError('empresa', t.contact.errors.empresa);
      valid = false;
    } else {
      setFieldError('empresa', '');
    }

    if (!objetivo) {
      setFieldError('objetivo', t.contact.errors.objetivo);
      valid = false;
    } else {
      setFieldError('objetivo', '');
    }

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
    const nome = document.getElementById('nome').value.trim();
    const empresa = document.getElementById('empresa').value.trim();
    const objetivo = objectiveSelect.value;
    const mensagem = document.getElementById('mensagem').value.trim();

    const protocolCode = `VP-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;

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
