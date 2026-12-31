/**
 * VALMONT PRIVATE — Institutional Experience Controller
 * Handles smooth cinematic transitions, scroll choreography, interactive dossiers,
 * editorial insights reader, active navigation spy, form validation & WhatsApp desk.
 */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5511999998400';

  /* ==========================================================================
     CURATED EXECUTIVE DATA: SOLUTIONS DOSSIERS
     ========================================================================== */
  const SOLUTIONS_DATA = {
    'gestao-patrimonial': {
      eyebrow: '01 · Wealth & Multi-Family Office',
      title: 'Gestão Patrimonial',
      objectiveValue: 'Gestão Patrimonial',
      lead: 'Arquitetura patrimonial completa para famílias empresárias e investidores de alto patrimônio que exigem preservação de capital, transparência institucional e consolidação global.',
      body: 'Atuamos como o braço técnico independente da família, coordenando contas custodiadas no Brasil, Suíça, Estados Unidos e Europa sob uma política de investimentos única, auditável e livre de conflitos.',
      deliverables: [
        'Política de Investimentos (IPS) desenhada para o perfil de liquidez e horizonte familiar',
        'Consolidação patrimonial multimoeda e multi-custodiante em relatórios executivos mensais',
        'Curadoria independente junto aos principais bancos privados internacionais',
        'Monitoramento contínuo de risco, volatilidade, correlações e exposição cambial'
      ]
    },
    'planejamento-estrategico': {
      eyebrow: '02 · Sucessão & Governança',
      title: 'Planejamento Financeiro Estratégico',
      objectiveValue: 'Planejamento Financeiro Estratégico',
      lead: 'Estruturamos a continuidade do patrimônio e da governança familiar através de modelagem financeira de longo prazo, engenharia tributária e planejamento sucessório.',
      body: 'Em parceria com escritórios jurídicos de primeira linha, alinhamos objetivos familiares, liquidez sucessória e eficiência fiscal em estruturas domésticas e internacionais que protegem o legado.',
      deliverables: [
        'Diagnóstico sucessório e simulação de cenários de transmissão patrimonial',
        'Estruturação de holdings patrimoniais, trusts, fundos exclusivos e veículos offshore',
        'Acordos de acionistas, protocolos familiares e preparação da próxima geração',
        'Otimização tributária contínua aderente às normas nacionais e internacionais'
      ]
    },
    'consultoria-empresarial': {
      eyebrow: '03 · Corporate Advisory',
      title: 'Consultoria Empresarial',
      objectiveValue: 'Consultoria Empresarial',
      lead: 'Inteligência financeira de conselho para fundadores, CEOs e CFOs em decisões críticas de crescimento, estrutura de capital e governança corporativa.',
      body: 'Conectamos a estratégia operacional da companhia à alocação eficiente de capital, elevando o padrão de previsibilidade financeira e ampliando o valor intrínseco do negócio.',
      deliverables: [
        'Revisão de estrutura de capital, gestão estratégica de tesouraria e proteção cambial',
        'Modelagem financeira avançada, valuation econômico e planos de expansão',
        'Implementação de comitês financeiros e indicadores de governança de padrão institucional',
        'Assessoria contínua para conselhos de administração e sócios controladores'
      ]
    },
    'estrategias-investimento': {
      eyebrow: '04 · Global Asset Allocation',
      title: 'Estratégias de Investimento',
      objectiveValue: 'Estratégias de Investimento',
      lead: 'Alocação proprietária que combina solidez em renda fixa global, crédito estruturado e acesso seletivo a ativos alternativos de alta convicção.',
      body: 'Nosso comitê de investimentos analisa ciclos macroeconômicos e prêmios de risco globais para construir portfólios resilientes, com foco em retorno real consistente ajustado ao risco.',
      deliverables: [
        'Alocação tática e estratégica entre Brasil, EUA, Europa e mercados selecionados',
        'Acesso a fundos globais de Private Equity, Venture Capital, Crédito Privado e Real Estate',
        'Estruturas de proteção cambial, juros reais e hedge de cauda para preservação',
        'Revisões trimestrais de portfólio conduzidas diretamente pelos sócios-gestores'
      ]
    },
    'estruturacao-negocios': {
      eyebrow: '05 · M&A & Capital Markets',
      title: 'Estruturação de Negócios',
      objectiveValue: 'Estruturação de Negócios',
      lead: 'Condução discreta e técnica de transações societárias estratégicas, eventos de liquidez e captações estruturadas sob total confidencialidade.',
      body: 'Acompanhamos o empresário em toda a jornada — da preparação financeira pré-transação à negociação final — preservando o valor estratégico da companhia e os interesses dos fundadores.',
      deliverables: [
        'Assessoria em fusões, aquisições, venda de controle e entrada de sócios estratégicos (M&A)',
        'Captação de dívida estruturada, emissões privadas e funding para projetos de expansão',
        'Reorganizações societárias, spin-offs e formação de veículos de coinvestimento',
        'Coordenação de due diligence financeira e negociação de termos contratuais'
      ]
    },
    'inteligencia-mercado': {
      eyebrow: '06 · Proprietary Research',
      title: 'Inteligência de Mercado',
      objectiveValue: 'Inteligência de Mercado',
      lead: 'Leitura independente de macroeconomia, geopolítica e tendências setoriais traduzida em decisões práticas para executivos e conselhos familiares.',
      body: 'Filtramos o ruído diário do mercado financeiro para entregar análises profundas, cenários probabilísticos e briefings reservados alinhados aos ativos reais dos nossos clientes.',
      deliverables: [
        'Cartas trimestrais de cenário macroeconômico global e doméstico',
        'Estudos setoriais proprietários para decisões de investimento e aquisição',
        'Briefings executivos sob demanda com economistas e estrategistas convidados',
        'Monitoramento de riscos geopolíticos, regulatórios e de política monetária'
      ]
    }
  };

  /* ==========================================================================
     CURATED EXECUTIVE DATA: EDITORIAL INSIGHTS ARTICLES
     ========================================================================== */
  const ARTICLES_DATA = {
    'juros-globais-alocacao': {
      eyebrow: 'Macroeconomia · Relatório Trimestral',
      title: 'A Nova Ordem das Taxas Globais: Como Reposicionar Grandes Patrimônios em 2027',
      meta: 'Comitê Macro Valmont · Dezembro 2026 · 7 min de leitura',
      lead: 'O encerramento de uma era de liquidez abundante exige uma revisão estrutural na forma como famílias investidoras equilibram juros reais domésticos, ativos em dólar e crédito privado global.',
      paragraphs: [
        'Nos últimos anos, investidores de alto patrimônio foram beneficiados por assimetrias claras nas curvas de juros locais. Contudo, a combinação de déficits fiscais persistentes nas economias centrais, reconfiguração das cadeias produtivas e divergência entre bancos centrais inaugura um ciclo em que a diversificação geográfica deixa de ser tática e torna-se estrutural.',
        'Em nossa leitura de comitê, portfólios concentrados em uma única moeda ou jurisdição ficam excessivamente expostos a choques de prêmio de risco. A alocação em títulos soberanos de qualidade, crédito corporativo investment grade em dólar e estratégias de crédito privado com garantias reais cria um amortecedor superior de poder de compra.',
        'Mais do que perseguir o ativo vencedor do trimestre, a disciplina patrimonial de 2027 privilegia liquidez calibrada, qualidade de balanço e estruturação tributária eficiente entre veículos locais e offshore.'
      ],
      takeaways: [
        'Estabelecer exposição estrutural em moedas fortes alinhada ao padrão de consumo e passivos da família.',
        'Priorizar crédito privado de alta qualidade e ativos reais geradores de caixa frente a ativos puramente especulativos.',
        'Rebalancear janelas de juros reais elevados com foco em preservação intergeracional e baixa correlação.'
      ]
    },
    'governanca-sucessoria': {
      eyebrow: 'Patrimônio & Legado · Governança Familiar',
      title: 'Arquitetura Sucessória e Estruturas Offshore sob o Novo Cenário Tributário',
      meta: 'Mesa de Planejamento Patrimonial · Dezembro 2026 · 6 min de leitura',
      lead: 'Mudanças regulatórias recentes não reduziram a relevância das estruturas internacionais — pelo contrário, elevaram a importância da governança, da sucessão ordenada e da substância jurídica.',
      paragraphs: [
        'Famílias empresárias frequentemente adiam decisões sucessórias até eventos inesperados, quando o custo emocional, operacional e tributário se multiplica. Estruturar o patrimônio com antecedência permite definir regras claras de governança, usufruto e liquidez sem comprometer o controle dos fundadores.',
        'Com o amadurecimento das regras de tributação de investimentos no exterior e fundos exclusivos, o diferencial deixou de estar em arbitragem fiscal de curto prazo e passou a residir na arquitetura consolidada: escolha correta de jurisdição, segregação de riscos empresariais e clareza na transição de comando.',
        'O sucesso de uma sucessão patrimonial não é medido apenas pela economia tributária, mas pela capacidade de manter a unidade familiar e a produtividade do capital ao longo de décadas.'
      ],
      takeaways: [
        'Revisar periodicamente holdings, testamentos e estruturas internacionais à luz das atualizações regulatórias.',
        'Criar reservas dedicadas de liquidez sucessória para evitar a venda forçada de ativos ilíquidos ou participações empresariais.',
        'Envolver a próxima geração em comitês consultivos de forma gradual e orientada por governança.'
      ]
    },
    'fusoes-aquisicoes-liquidez': {
      eyebrow: 'Negócios & M&A · Corporate Advisory',
      title: 'Eventos de Liquidez: Preparando Empresas Familiares para M&A com Múltiplos Premium',
      meta: 'Mesa de Estruturação & M&A · Novembro 2026 · 5 min de leitura',
      lead: 'Os múltiplos mais elevados em operações de M&A raramente são conquistados na mesa de negociação final — eles são construídos 18 a 36 meses antes do primeiro mandato.',
      paragraphs: [
        'Compradores estratégicos e fundos de private equity precificam previsibilidade. Empresas familiares com resultados excepcionais frequentemente sofrem descontos de valuation por misturarem despesas patrimoniais ao caixa operacional, carecerem de demonstrações auditadas ou dependerem excessivamente da figura do fundador.',
        'Uma preparação disciplinada envolve profissionalizar a governança financeira, segregar imóveis e ativos não operacionais, consolidar indicadores de margem e recorrência e estruturar um plano de sucessão executiva que demonstre autonomia operacional.',
        'Da mesma forma, o planejamento patrimonial pré-liquidez é determinante: estruturar a destinação do capital antes da assinatura do contrato garante eficiência fiscal e protege o empresário da euforia pós-evento.'
      ],
      takeaways: [
        'Iniciar a preparação financeira e societária com pelo menos 18 meses de antecedência em relação à transação.',
        'Segregar patrimônio pessoal e operacional para evidenciar a real geração de caixa da companhia.',
        'Definir a política de alocação do patrimônio líquido antes do fechamento do evento de liquidez.'
      ]
    }
  };

  /* ==========================================================================
     DOM REFERENCES
     ========================================================================== */
  const body = document.body;
  const preloader = document.getElementById('preloader');
  const header = document.getElementById('site-header');
  const floatingWhatsapp = document.getElementById('floating-whatsapp');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const sections = document.querySelectorAll('main section[id]');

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

  let lastFocusedElement = null;

  /* ==========================================================================
     INITIALIZATION & PRELOADER
     ========================================================================== */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  const finishPreloader = () => {
    if (preloader && !preloader.classList.contains('is-hidden')) {
      preloader.classList.add('is-hidden');
    }
    body.classList.add('is-ready');
  };

  if (document.readyState === 'complete') {
    setTimeout(finishPreloader, 260);
  } else {
    window.addEventListener('load', () => setTimeout(finishPreloader, 300), { once: true });
    // Safety fallback so content is never blocked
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

    revealElements.forEach((el, index) => {
      // Subtle stagger for sibling cards inside grids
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

  // Animated Counters
  const counters = document.querySelectorAll('[data-counter]');
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.counter);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      const formatted =
        decimals > 0
          ? current.toFixed(decimals).replace('.', ',')
          : Math.round(current).toString();
      el.textContent = `${prefix}${formatted}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  };

  if (!prefersReducedMotion && 'IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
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
  const openModal = (eyebrow, htmlContent) => {
    if (!modal || !modalBody || !modalEyebrow) return;
    lastFocusedElement = document.activeElement;
    modalEyebrow.textContent = eyebrow;
    modalBody.innerHTML = htmlContent;
    modalBody.scrollTop = 0;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('is-locked');

    const closeBtn = modal.querySelector('[data-close-modal].icon-close');
    setTimeout(() => closeBtn?.focus(), 60);
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!mobileDrawer?.classList.contains('is-open')) {
      body.classList.remove('is-locked');
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  modalCloseTriggers.forEach((el) => el.addEventListener('click', closeModal));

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
      const key = trigger.dataset.openSolution;
      const data = SOLUTIONS_DATA[key];
      if (!data) return;

      const listHtml = data.deliverables.map((item) => `<li>${item}</li>`).join('');
      const html = `
        <h3 class="modal__title" id="modal-title">${data.title}</h3>
        <p class="modal__lead">${data.lead}</p>
        <p class="modal__prose">${data.body}</p>
        <h4 class="modal__list-title">Escopo &amp; Entregáveis Estratégicos</h4>
        <ul class="modal__list">${listHtml}</ul>
        <div class="modal__cta">
          <p class="modal__cta-note">Mandato confidencial conduzido por sócios seniores.</p>
          <button type="button" class="btn btn--primary" data-schedule-objective="${data.objectiveValue}">
            <span>Agendar conversa sobre esta solução</span>
          </button>
        </div>
      `;
      openModal(data.eyebrow, html);
    });
  });

  // Editorial Article Reader triggers
  document.querySelectorAll('[data-open-article]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const key = trigger.dataset.openArticle;
      const article = ARTICLES_DATA[key];
      if (!article) return;

      const paragraphsHtml = article.paragraphs
        .map((p) => `<p class="modal__prose">${p}</p>`)
        .join('');
      const takeawaysHtml = article.takeaways.map((item) => `<li>${item}</li>`).join('');

      const html = `
        <h3 class="modal__title" id="modal-title">${article.title}</h3>
        <div class="modal__meta">${article.meta}</div>
        <p class="modal__lead">${article.lead}</p>
        ${paragraphsHtml}
        <h4 class="modal__list-title">Diretrizes do Comitê Valmont</h4>
        <ul class="modal__list">${takeawaysHtml}</ul>
        <div class="modal__cta">
          <p class="modal__cta-note">Deseja aprofundar esta tese com nossa mesa de inteligência?</p>
          <button type="button" class="btn btn--primary" data-schedule-objective="Inteligência de Mercado">
            <span>Solicitar briefing executivo</span>
          </button>
        </div>
      `;
      openModal(article.eyebrow, html);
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
     BRAZILIAN PHONE MASK & EXCLUSIVE CONTACT FORM VALIDATION
     ========================================================================== */
  const formatPhone = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits.length ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  phoneInput?.addEventListener('input', (event) => {
    event.target.value = formatPhone(event.target.value);
  });

  const setFieldError = (fieldId, message) => {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (field) field.classList.toggle('is-invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message || '';
  };

  const validateForm = () => {
    let valid = true;
    const nome = document.getElementById('nome')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const telefone = document.getElementById('telefone')?.value.trim() || '';
    const empresa = document.getElementById('empresa')?.value.trim() || '';
    const objetivo = objectiveSelect?.value || '';

    if (nome.length < 3) {
      setFieldError('nome', 'Informe seu nome completo.');
      valid = false;
    } else {
      setFieldError('nome', '');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      setFieldError('email', 'Informe um endereço de e-mail válido.');
      valid = false;
    } else {
      setFieldError('email', '');
    }

    const phoneDigits = telefone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setFieldError('telefone', 'Informe um telefone com DDD para retorno.');
      valid = false;
    } else {
      setFieldError('telefone', '');
    }

    if (empresa.length < 2) {
      setFieldError('empresa', 'Informe sua empresa ou grupo familiar.');
      valid = false;
    } else {
      setFieldError('empresa', '');
    }

    if (!objetivo) {
      setFieldError('objetivo', 'Selecione o objetivo da sua consulta.');
      valid = false;
    } else {
      setFieldError('objetivo', '');
    }

    return valid;
  };

  // Clear field errors on user interaction
  ['nome', 'email', 'telefone', 'empresa', 'objetivo'].forEach((id) => {
    const el = document.getElementById(id);
    el?.addEventListener('input', () => setFieldError(id, ''));
    el?.addEventListener('change', () => setFieldError(id, ''));
  });

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const nome = document.getElementById('nome').value.trim();
    const empresa = document.getElementById('empresa').value.trim();
    const objetivo = objectiveSelect.value;
    const mensagem = document.getElementById('mensagem').value.trim();

    const protocolCode = `VP-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;

    const firstName = nome.split(' ')[0];
    if (formSuccessText) {
      formSuccessText.textContent = `Prezado(a) ${firstName}, sua solicitação referente a ${objetivo} (${empresa}) foi encaminhada à nossa mesa de sócios. Retornaremos em até 4 horas úteis.`;
    }
    if (formProtocol) {
      formProtocol.textContent = `Protocolo Confidencial · ${protocolCode}`;
    }

    const waText = [
      `Olá, equipe Valmont Private.`,
      `Sou ${nome} (${empresa}) e acabei de registrar o protocolo ${protocolCode}.`,
      `Interesse principal: ${objetivo}.`,
      mensagem ? `Contexto: ${mensagem}` : ''
    ]
      .filter(Boolean)
      .join(' ');

    if (whatsappSummaryLink) {
      whatsappSummaryLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    }

    contactForm.hidden = true;
    if (formSuccess) formSuccess.hidden = false;
  });

  formResetBtn?.addEventListener('click', () => {
    contactForm?.reset();
    if (contactForm) contactForm.hidden = false;
    if (formSuccess) formSuccess.hidden = true;
    document.getElementById('nome')?.focus();
  });
})();
