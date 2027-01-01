/**
 * VALMONT PRIVATE — Global Multilingual Pack (9 Languages + RTL) & Jurisdiction UI Dictionary
 * Extends window.VALMONT_I18N with:
 *   - Jurisdiction selector, active regulatory profile, sanctions & Sharia labels for PT / EN / ES
 *   - Full institutional & financial UI packs for FR, DE, IT, ZH, JA, AR (RTL)
 * Deep-merges cleanly over EN baseline so no translation key ever resolves undefined.
 */

(() => {
  'use strict';

  const LANG_META = {
    pt: { code: 'pt', short: 'PT', native: 'Português', htmlLang: 'pt-BR', dir: 'ltr' },
    en: { code: 'en', short: 'EN', native: 'English', htmlLang: 'en-US', dir: 'ltr' },
    es: { code: 'es', short: 'ES', native: 'Español', htmlLang: 'es-ES', dir: 'ltr' },
    fr: { code: 'fr', short: 'FR', native: 'Français', htmlLang: 'fr-FR', dir: 'ltr' },
    de: { code: 'de', short: 'DE', native: 'Deutsch', htmlLang: 'de-DE', dir: 'ltr' },
    it: { code: 'it', short: 'IT', native: 'Italiano', htmlLang: 'it-IT', dir: 'ltr' },
    zh: { code: 'zh', short: '中文', native: '中文 (简体)', htmlLang: 'zh-CN', dir: 'ltr' },
    ja: { code: 'ja', short: '日本語', native: '日本語', htmlLang: 'ja-JP', dir: 'ltr' },
    ar: { code: 'ar', short: 'العربية', native: 'العربية', htmlLang: 'ar-SA', dir: 'rtl' }
  };

  window.VALMONT_LANG_META = LANG_META;
  window.VALMONT_SUPPORTED_LANGS = Object.keys(LANG_META);

  const deepMerge = (base, override) => {
    if (!override || typeof override !== 'object' || Array.isArray(override)) {
      return override !== undefined ? override : base;
    }
    const out = Array.isArray(base) ? [...base] : { ...(base || {}) };
    Object.keys(override).forEach((k) => {
      if (
        override[k] &&
        typeof override[k] === 'object' &&
        !Array.isArray(override[k]) &&
        base &&
        base[k] &&
        typeof base[k] === 'object' &&
        !Array.isArray(base[k])
      ) {
        out[k] = deepMerge(base[k], override[k]);
      } else {
        out[k] = override[k];
      }
    });
    return out;
  };

  const JURISDICTION_UI = {
    pt: {
      selectorBtnLabel: 'País / Regras',
      modalEyebrow: 'Jurisdição Global · 248 Países & Territórios (ISO 3166-1)',
      modalTitle: 'Selecionar País e Regras Financeiras',
      modalSub: 'Todas as regras de pagamentos, moeda, tributos, KYC/AML, crédito, bolsa e privacidade adaptam-se instantaneamente à jurisdição escolhida.',
      searchPlaceholder: 'Buscar país, endônimo nativo, capital, código ISO ou moeda (ex.: Japão, Deutschland, Berna, JPY, Cayman)...',
      filterAll: 'Todas (248)',
      filterSovereign: 'Estados Soberanos',
      filterTerritory: 'Centros Financeiros / Territórios',
      filterRestricted: 'EDD / Sanções / Restritos',
      activeLabel: 'Jurisdição Ativa',
      officialLangHint: 'Idioma oficial disponível na interface:',
      switchLangBtn: 'Usar idioma oficial',
      profileTitle: 'Perfil Regulatório da Jurisdição Ativa',
      lblEndonym: 'Nome Nativo (Endônimo)',
      lblCapital: 'Capital(is) Oficial(is)',
      lblLanguages: 'Línguas Oficiais & Escrita',
      lblCurrency: 'Moeda Oficial (ISO 4217)',
      lblCentralBank: 'Banco Central / Autoridade Monetária',
      lblRegulator: 'Regulador de Capitais & Suitability',
      lblFiu: 'Unidade de Inteligência Financeira (AML/FIU)',
      lblPrivacy: 'Lei de Privacidade & Dados',
      lblTaxReporting: 'Transparência Fiscal Internacional',
      lblAmlThreshold: 'Limiar AML / EDD Local',
      lblSanctions: 'Classificação FATF / Sanções',
      lblPaymentRails: 'Trilhos de Pagamento Locais',
      lblExchange: 'Bolsa & Ciclo de Liquidação',
      lblCreditLaw: 'Regime de Crédito & Teto Legal',
      sanctionBannerTitle: 'Restrição Regulatória / Compliance Internacional Ativa',
      shariaToggle: 'Modo Finanças Islâmicas (Sharia · Murabaha / Zero-Riba)',
      shariaActiveBadge: 'Sharia Compliant · Margem Murabaha (Zero-Riba)',
      usuryWarning: 'Taxa simulada acima do teto legal de juros da jurisdição ativa.',
      taxIdInvalid: 'Formato de documento fiscal (Tax ID) inválido para a jurisdição selecionada.',
      wireBlockedError: 'Transferências internacionais SWIFT estão bloqueadas por sanções OFAC/ONU ou restrição bancária para esta jurisdição.',
      statusSovereign: 'Soberano',
      statusTerritory: 'Território / Hub',
      statusLimited: 'Reconhecimento Limitado',
      fxOffline: 'Câmbio ref. ISO 4217',
      fxLive: 'Câmbio sincronizado',
      toastCountryChanged: 'Regras financeiras atualizadas para:'
    },
    en: {
      selectorBtnLabel: 'Country / Rules',
      modalEyebrow: 'Global Jurisdiction · 248 Countries & Territories (ISO 3166-1)',
      modalTitle: 'Select Country & Financial Rules',
      modalSub: 'All payment rails, currency, taxes, KYC/AML thresholds, credit laws, equity exchanges, and privacy rules adapt immediately to your selected jurisdiction.',
      searchPlaceholder: 'Search country, native endonym, capital, ISO code, or currency (e.g., Japan, Deutschland, Bern, JPY, Cayman)...',
      filterAll: 'All (248)',
      filterSovereign: 'Sovereign States',
      filterTerritory: 'Financial Hubs / Territories',
      filterRestricted: 'EDD / Sanctions / Restricted',
      activeLabel: 'Active Jurisdiction',
      officialLangHint: 'Official UI language available:',
      switchLangBtn: 'Switch to official language',
      profileTitle: 'Active Jurisdiction Regulatory Profile',
      lblEndonym: 'Native Name (Endonym)',
      lblCapital: 'Official Capital(s)',
      lblLanguages: 'Official Languages & Script',
      lblCurrency: 'Official Currency (ISO 4217)',
      lblCentralBank: 'Central Bank / Monetary Authority',
      lblRegulator: 'Securities Regulator & Suitability',
      lblFiu: 'Financial Intelligence Unit (AML/FIU)',
      lblPrivacy: 'Data Privacy Law',
      lblTaxReporting: 'Cross-Border Tax Transparency',
      lblAmlThreshold: 'Local AML / EDD Threshold',
      lblSanctions: 'FATF / Sanctions Status',
      lblPaymentRails: 'Local Payment Rails',
      lblExchange: 'Stock Exchange & Clearing Cycle',
      lblCreditLaw: 'Credit Regime & Usury Cap',
      sanctionBannerTitle: 'Active International Sanctions / Banking Restriction',
      shariaToggle: 'Islamic Finance Mode (Sharia · Murabaha / Zero-Riba)',
      shariaActiveBadge: 'Sharia Compliant · Fixed Murabaha Profit (Zero-Riba)',
      usuryWarning: 'Simulated rate exceeds the statutory interest cap for this jurisdiction.',
      taxIdInvalid: 'Invalid Tax ID format for the selected jurisdiction.',
      wireBlockedError: 'Cross-border SWIFT wires are blocked under OFAC/UN sanctions or correspondent banking restrictions for this jurisdiction.',
      statusSovereign: 'Sovereign',
      statusTerritory: 'Territory / Hub',
      statusLimited: 'Limited Recognition',
      fxOffline: 'ISO 4217 ref. FX',
      fxLive: 'Live synced FX',
      toastCountryChanged: 'Financial rules updated for:'
    },
    es: {
      selectorBtnLabel: 'País / Reglas',
      modalEyebrow: 'Jurisdicción Global · 248 Países y Territorios (ISO 3166-1)',
      modalTitle: 'Seleccionar País y Reglas Financieras',
      modalSub: 'Todos los medios de pago, moneda, impuestos, KYC/AML, crédito, bolsa y privacidad se adaptan al instante a la jurisdicción seleccionada.',
      searchPlaceholder: 'Buscar país, endónimo nativo, capital, código ISO o moneda (ej.: Japón, Deutschland, Berna, JPY, Caimán)...',
      filterAll: 'Todas (248)',
      filterSovereign: 'Estados Soberanos',
      filterTerritory: 'Centros Financieros / Territorios',
      filterRestricted: 'EDD / Sanciones / Restringidos',
      activeLabel: 'Jurisdicción Activa',
      officialLangHint: 'Idioma oficial disponible en la interfaz:',
      switchLangBtn: 'Usar idioma oficial',
      profileTitle: 'Perfil Regulatorio de la Jurisdicción Activa',
      lblEndonym: 'Nombre Nativo (Endónimo)',
      lblCapital: 'Capital(es) Oficial(es)',
      lblLanguages: 'Idiomas Oficiales y Escritura',
      lblCurrency: 'Moneda Oficial (ISO 4217)',
      lblCentralBank: 'Banco Central / Autoridad Monetaria',
      lblRegulator: 'Regulador Bursátil e Idoneidad',
      lblFiu: 'Unidad de Inteligencia Financiera (AML/UIF)',
      lblPrivacy: 'Ley de Privacidad y Datos',
      lblTaxReporting: 'Transparencia Fiscal Internacional',
      lblAmlThreshold: 'Umbral AML / EDD Local',
      lblSanctions: 'Clasificación GAFI / Sanciones',
      lblPaymentRails: 'Rieles de Pago Locales',
      lblExchange: 'Bolsa y Ciclo de Liquidación',
      lblCreditLaw: 'Régimen de Crédito y Tope Legal',
      sanctionBannerTitle: 'Restricción Regulatoria / Sanciones Internacionales Activas',
      shariaToggle: 'Modo Finanzas Islámicas (Sharia · Murabaha / Sin Riba)',
      shariaActiveBadge: 'Sharia Compliant · Margen Murabaha (Sin Riba)',
      usuryWarning: 'La tasa simulada supera el tope legal de usura de la jurisdicción activa.',
      taxIdInvalid: 'Formato de identificación fiscal (Tax ID) inválido para el país seleccionado.',
      wireBlockedError: 'Las transferencias SWIFT están bloqueadas por sanciones OFAC/ONU o restricción bancaria en esta jurisdicción.',
      statusSovereign: 'Soberano',
      statusTerritory: 'Territorio / Hub',
      statusLimited: 'Reconocimiento Limitado',
      fxOffline: 'Cambio ref. ISO 4217',
      fxLive: 'Cambio sincronizado',
      toastCountryChanged: 'Reglas financieras actualizadas para:'
    }
  };

  /* ==========================================================================
     6 NEW GLOBAL LANGUAGES: FR, DE, IT, ZH, JA, AR (RTL)
     ========================================================================== */
  const EXTRA_LANGS = {
    fr: {
      htmlLang: 'fr-FR',
      dir: 'ltr',
      meta: {
        title: 'VALMONT PRIVATE | Gestion de Patrimoine, Trésorerie Mondiale & Stratégie',
        description: 'Valmont Private — Gestion de patrimoine indépendante, multi-family office et plateforme financière mondiale conforme aux réglementations locales.'
      },
      common: {
        skipLink: 'Aller au contenu principal',
        openMenu: 'Ouvrir le menu',
        closeMenu: 'Fermer le menu',
        closeModal: 'Fermer la fenêtre',
        langSelectorLabel: 'Choisir la langue',
        exploreDossier: 'Explorer le dossier',
        readAnalysis: 'Lire l’analyse complète',
        privateDesk: 'Private Desk',
        optional: '(optionnel)'
      },
      nav: {
        home: 'Accueil',
        about: 'À propos',
        aboutFull: 'À propos',
        solutions: 'Solutions',
        solutionsFull: 'Nos Solutions',
        philosophy: 'Philosophie',
        philosophyFull: 'Notre Philosophie',
        differentials: 'Avantages',
        insights: 'Analyses',
        insightsFull: 'Analyses & Marchés',
        contact: 'Contact Privé',
        drawerCta: 'Planifier un entretien privé'
      },
      hero: {
        eyebrow: 'Gestion de Patrimoine · Multi-Family Office · Conseil',
        titleHtml: 'Stratégie financière pour ceux qui bâtissent de <em>grands héritages</em>.',
        subtitle: 'Intelligence stratégique, trésorerie internationale et conformité réglementaire adaptées à chaque juridiction.',
        ctaPrimary: 'Découvrir nos solutions',
        ctaSecondary: 'Planifier un entretien privé',
        presenceLabel: 'Présence Internationale',
        scrollCue: 'Explorer'
      },
      platform: {
        navPlatform: 'Système',
        navPortalBtn: 'Portail Financier',
        eyebrow: '05 · Système Financier & Encaissements Mondiaux',
        title: 'Plateforme intégrée de trésorerie et moyens de paiement locaux.',
        intro: 'Centralisez les encaissements nationaux et internationaux selon les règles bancaires, fiscales et de conformité du pays sélectionné.',
        methodsEyebrow: 'Architecture d’Encaissement',
        methodsTitle: 'Six canaux institutionnels adaptés à la juridiction active.',
        dashboard: {
          title: 'Tableau de Bord Financier & Trésorerie',
          btnNewCharge: 'Nouvelle Facture',
          btnExportCsv: 'Exporter CSV',
          btnResetDemo: 'Réinitialiser',
          currencyLabel: 'Devise d’affichage',
          kpis: { balance: 'Solde Consolidé', received: 'Encaissements Réglés', pending: 'À Recevoir / En Transit', reconciliation: 'Taux de Rapprochement' },
          ledger: { title: 'Grand Livre des Encaissements', searchPlaceholder: 'Rechercher client, référence, Tax ID...', filterStatusAll: 'Tous les statuts', filterMethodAll: 'Tous les canaux', colRef: 'Référence / Client', colMethod: 'Moyen de Paiement', colDue: 'Échéance', colAmount: 'Montant Net', colStatus: 'Statut', colActions: 'Actions', actionPay: 'Payer / Détails', actionReceipt: 'Reçu', actionDelete: 'Supprimer' },
          status: { paid: 'Réglé', pending: 'En attente', processing: 'En révision' }
        },
        chargeModal: { title: 'Nouvelle Facture / Encaissement', submitBtn: 'Émettre et Générer le Paiement' },
        checkoutModal: { copyBtn: 'Copier', copiedBtn: 'Copié !', simulateBtn: 'Confirmer le Règlement', printBtn: 'Imprimer / PDF' }
      },
      modules: {
        tabs: { treasury: 'Trésorerie & Paiements', consignado: 'Crédit & Financement', equities: 'Actions & Portefeuille' },
        consignado: {
          title: 'Simulateur de Crédit, Capacité & Portabilité',
          formTitle: 'Simuler une Opération / Nouveau Contrat',
          btnRegister: 'Enregistrer le Contrat',
          btnPortability: 'Simuler Rachat / Portabilité',
          marginOk: 'Conforme à la capacité légale',
          marginExceeded: 'Dépasse la limite légale d’endettement'
        },
        equities: {
          title: 'Desk Actions, Portefeuille Global & Dividendes',
          orderTitle: 'Carnet d’Ordres (Achat / Vente)',
          sideBuy: 'Achat',
          sideSell: 'Vente',
          btnExecute: 'Exécuter l’Ordre',
          btnCreditDividends: 'Créditer les Dividendes en Trésorerie'
        }
      },
      compliance: {
        navCompliance: 'Conformité',
        eyebrow: '05B · Gouvernance Réglementaire & Droit Financier Mondial',
        title: 'Architecture alignée sur les lois financières du pays sélectionné.'
      },
      contact: {
        eyebrow: '06 · Contact Exclusif',
        title: 'Initiez un échange confidentiel avec nos associés.'
      },
      jurisdiction: {
        selectorBtnLabel: 'Pays / Règles',
        modalEyebrow: 'Juridiction Mondiale · 248 Pays & Territoires (ISO 3166-1)',
        modalTitle: 'Sélectionner le Pays et les Règles Financières',
        modalSub: 'Les moyens de paiement, devises, taxes, seuils LCB-FT/KYC, règles de crédit, bourses et lois sur les données s’adaptent instantanément.',
        searchPlaceholder: 'Rechercher pays, endonyme natif, capitale, ISO ou devise (ex. : France, Deutschland, 東京, CHF)...',
        filterAll: 'Toutes (248)',
        filterSovereign: 'États Souverains',
        filterTerritory: 'Centres Financiers / Territoires',
        filterRestricted: 'EDD / Sanctions / Restreints',
        activeLabel: 'Juridiction Active',
        officialLangHint: 'Langue officielle disponible :',
        switchLangBtn: 'Utiliser la langue officielle',
        profileTitle: 'Profil Réglementaire de la Juridiction Active',
        lblEndonym: 'Nom Natif (Endonyme)',
        lblCapital: 'Capitale(s) Officielle(s)',
        lblLanguages: 'Langues Officielles & Écriture',
        lblCurrency: 'Devise Officielle (ISO 4217)',
        lblCentralBank: 'Banque Centrale',
        lblRegulator: 'Régulateur des Marchés',
        lblFiu: 'Cellule de Renseignement Financier (FIU)',
        lblPrivacy: 'Loi sur la Protection des Données',
        lblTaxReporting: 'Transparence Fiscale Internationale',
        lblAmlThreshold: 'Seuil LCB-FT / EDD Local',
        lblSanctions: 'Statut GAFI / Sanctions',
        lblPaymentRails: 'Réseaux de Paiement Locaux',
        lblExchange: 'Bourse & Cycle de Règlement',
        lblCreditLaw: 'Régime de Crédit & Taux d’Usure',
        sanctionBannerTitle: 'Restriction Réglementaire / Sanctions Internationales Actives',
        shariaToggle: 'Mode Finance Islamique (Charia · Mourabaha / Sans Riba)',
        shariaActiveBadge: 'Conforme Charia · Marge Mourabaha (Sans Riba)',
        usuryWarning: 'Le taux simulé dépasse le plafond légal d’usure de cette juridiction.',
        taxIdInvalid: 'Format d’identifiant fiscal invalide pour la juridiction sélectionnée.',
        wireBlockedError: 'Les virements SWIFT sont bloqués par sanctions OFAC/ONU ou restrictions bancaires.',
        statusSovereign: 'Souverain',
        statusTerritory: 'Territoire / Hub',
        statusLimited: 'Reconnaissance Limitée',
        fxOffline: 'Change réf. ISO 4217',
        fxLive: 'Change synchronisé',
        toastCountryChanged: 'Règles financières activées pour :'
      }
    },

    de: {
      htmlLang: 'de-DE',
      dir: 'ltr',
      meta: {
        title: 'VALMONT PRIVATE | Vermögensverwaltung, Global Treasury & Strategie',
        description: 'Valmont Private — Unabhängiges Multi-Family Office und globale Finanzplattform mit länderübergreifender Regulierung.'
      },
      common: {
        skipLink: 'Zum Hauptinhalt springen',
        openMenu: 'Menü öffnen',
        closeMenu: 'Menü schließen',
        closeModal: 'Fenster schließen',
        langSelectorLabel: 'Sprache wählen',
        exploreDossier: 'Dossier ansehen',
        readAnalysis: 'Analyse lesen',
        privateDesk: 'Private Desk',
        optional: '(optional)'
      },
      nav: {
        home: 'Start',
        about: 'Über uns',
        aboutFull: 'Über uns',
        solutions: 'Lösungen',
        solutionsFull: 'Unsere Lösungen',
        philosophy: 'Philosophie',
        philosophyFull: 'Unsere Philosophie',
        differentials: 'Stärken',
        insights: 'Einblicke',
        insightsFull: 'Marktanalysen',
        contact: 'Exklusiver Kontakt',
        drawerCta: 'Vertrauliches Gespräch vereinbaren'
      },
      hero: {
        eyebrow: 'Wealth Management · Multi-Family Office · Advisory',
        titleHtml: 'Finanzstrategie für alle, die <em>bleibende Werte</em> schaffen.',
        subtitle: 'Globale Treasury-Plattform mit dynamischer Anpassung an Zahlungsverkehr, Steuern, KYC/AML und Finanzrecht jedes Landes.',
        ctaPrimary: 'Lösungen entdecken',
        ctaSecondary: 'Gespräch vereinbaren',
        presenceLabel: 'Internationale Präsenz',
        scrollCue: 'Entdecken'
      },
      platform: {
        navPlatform: 'System',
        navPortalBtn: 'Finanzportal',
        eyebrow: '05 · Globales Finanz- & Zahlungssystem',
        title: 'Integrierte Treasury-Plattform mit lokalen Zahlungswegen.',
        dashboard: {
          title: 'Finanz-Dashboard & Zahlungszentrale',
          btnNewCharge: 'Neue Forderung',
          btnExportCsv: 'CSV exportieren',
          btnResetDemo: 'Zurücksetzen',
          currencyLabel: 'Anzeigewährung',
          kpis: { balance: 'Konsolidierter Saldo', received: 'Beglichene Eingänge', pending: 'Offen / Unterwegs', reconciliation: 'Abstimmungsquote' },
          ledger: { title: 'Forderungs- & Zahlungsbuch', searchPlaceholder: 'Kunde, Referenz, Steuer-ID suchen...', filterStatusAll: 'Alle Status', filterMethodAll: 'Alle Kanäle', colRef: 'Referenz / Kunde', colMethod: 'Zahlungsweg', colDue: 'Fälligkeit', colAmount: 'Nettobetrag', colStatus: 'Status', colActions: 'Aktionen', actionPay: 'Details / Zahlen', actionReceipt: 'Beleg', actionDelete: 'Entfernen' },
          status: { paid: 'Beglichen', pending: 'Offen', processing: 'In Prüfung' }
        },
        chargeModal: { title: 'Neue Forderung erstellen', submitBtn: 'Forderung ausstellen' },
        checkoutModal: { copyBtn: 'Kopieren', copiedBtn: 'Kopiert!', simulateBtn: 'Zahlung bestätigen', printBtn: 'Drucken / PDF' }
      },
      modules: {
        tabs: { treasury: 'Treasury & Zahlungen', consignado: 'Kredit & Finanzierung', equities: 'Aktien & Portfolio' },
        consignado: {
          title: 'Kredit-, Tragfähigkeits- & Umschuldungssimulator',
          formTitle: 'Kredit simulieren / Vertrag erfassen',
          btnRegister: 'Vertrag erfassen',
          btnPortability: 'Umschuldung simulieren',
          marginOk: 'Innerhalb der gesetzlichen Grenze',
          marginExceeded: 'Überschreitet die zulässige Quote'
        },
        equities: {
          title: 'Aktien-Desk, Globales Portfolio & Dividenden',
          orderTitle: 'Ordermaske (Kauf / Verkauf)',
          sideBuy: 'Kauf',
          sideSell: 'Verkauf',
          btnExecute: 'Order ausführen',
          btnCreditDividends: 'Dividenden gutschreiben'
        }
      },
      compliance: {
        navCompliance: 'Compliance',
        eyebrow: '05B · Regulatorische Governance & Weltweites Finanzrecht',
        title: 'Architektur im Einklang mit den Finanzgesetzen des gewählten Landes.'
      },
      contact: {
        eyebrow: '06 · Exklusiver Kontakt',
        title: 'Starten Sie ein vertrauliches Gespräch mit unseren Partnern.'
      },
      jurisdiction: {
        selectorBtnLabel: 'Land / Regeln',
        modalEyebrow: 'Globale Jurisdiktion · 248 Länder & Gebiete (ISO 3166-1)',
        modalTitle: 'Land & Finanzvorschriften wählen',
        modalSub: 'Zahlungswege, Währung, Steuern, GwG/KYC-Schwellen, Kreditrecht, Börsen und Datenschutz passen sich sofort an.',
        searchPlaceholder: 'Land, Endonym, Hauptstadt, ISO-Code oder Währung suchen (z. B. Deutschland, Bern, 日本, CHF)...',
        filterAll: 'Alle (248)',
        filterSovereign: 'Souveräne Staaten',
        filterTerritory: 'Finanzplätze / Gebiete',
        filterRestricted: 'EDD / Sanktionen / Eingeschränkt',
        activeLabel: 'Aktive Jurisdiktion',
        officialLangHint: 'Amtssprache verfügbar:',
        switchLangBtn: 'Amtssprache verwenden',
        profileTitle: 'Regulatorisches Profil der aktiven Jurisdiktion',
        lblEndonym: 'Eigenname (Endonym)',
        lblCapital: 'Offizielle Hauptstadt',
        lblLanguages: 'Amtssprachen & Schrift',
        lblCurrency: 'Offizielle Währung (ISO 4217)',
        lblCentralBank: 'Zentralbank',
        lblRegulator: 'Wertpapieraufsicht',
        lblFiu: 'Financial Intelligence Unit (FIU)',
        lblPrivacy: 'Datenschutzgesetz',
        lblTaxReporting: 'Internationale Steuertransparenz',
        lblAmlThreshold: 'Lokale AML / EDD-Schwelle',
        lblSanctions: 'FATF / Sanktionsstatus',
        lblPaymentRails: 'Lokale Zahlungswege',
        lblExchange: 'Börse & Abwicklungszyklus',
        lblCreditLaw: 'Kreditrecht & Zinsobergrenze',
        sanctionBannerTitle: 'Aktive internationale Sanktionen / Bankbeschränkung',
        shariaToggle: 'Islamisches Finanzwesen (Scharia · Murabaha / Zinsfrei)',
        shariaActiveBadge: 'Scharia-konform · Murabaha-Gewinnmarge (Zinsfrei)',
        usuryWarning: 'Simulierter Zinssatz überschreitet die gesetzliche Obergrenze.',
        taxIdInvalid: 'Ungültiges Steuer-ID-Format für die gewählte Jurisdiktion.',
        wireBlockedError: 'SWIFT-Überweisungen sind aufgrund von OFAC/UN-Sanktionen gesperrt.',
        statusSovereign: 'Souverän',
        statusTerritory: 'Gebiet / Finanzplatz',
        statusLimited: 'Eingeschränkte Anerkennung',
        fxOffline: 'ISO 4217 Ref.-Kurs',
        fxLive: 'Live-Wechselkurs',
        toastCountryChanged: 'Finanzregeln aktualisiert für:'
      }
    },

    it: {
      htmlLang: 'it-IT',
      dir: 'ltr',
      meta: {
        title: 'VALMONT PRIVATE | Gestione Patrimoniale, Tesoreria Globale & Strategia',
        description: 'Valmont Private — Multi-Family Office indipendente e piattaforma finanziaria globale conforme alle normative di ogni paese.'
      },
      common: {
        skipLink: 'Vai al contenuto principale',
        openMenu: 'Apri menu',
        closeMenu: 'Chiudi menu',
        closeModal: 'Chiudi finestra',
        langSelectorLabel: 'Seleziona lingua',
        exploreDossier: 'Esplora dossier',
        readAnalysis: 'Leggi analisi completa',
        privateDesk: 'Private Desk',
        optional: '(opzionale)'
      },
      nav: {
        home: 'Home',
        about: 'Chi siamo',
        aboutFull: 'Chi siamo',
        solutions: 'Soluzioni',
        solutionsFull: 'Le nostre soluzioni',
        philosophy: 'Filosofia',
        philosophyFull: 'La nostra filosofia',
        differentials: 'Punti di forza',
        insights: 'Analisi',
        insightsFull: 'Analisi & Mercati',
        contact: 'Contatto Privato',
        drawerCta: 'Prenota un incontro riservato'
      },
      hero: {
        eyebrow: 'Wealth Management · Multi-Family Office · Advisory',
        titleHtml: 'Strategia finanziaria per chi costruisce <em>grandi eredità</em>.',
        subtitle: 'Intelligenza finanziaria e tesoreria globale conformi alle regole fiscali, bancarie e normative di ogni giurisdizione.',
        ctaPrimary: 'Scopri le soluzioni',
        ctaSecondary: 'Prenota un incontro riservato',
        presenceLabel: 'Presenza Internazionale',
        scrollCue: 'Esplora'
      },
      platform: {
        navPlatform: 'Sistema',
        navPortalBtn: 'Portale Finanziario',
        eyebrow: '05 · Sistema Finanziario & Incassi Globali',
        title: 'Piattaforma integrata di tesoreria e pagamenti locali.',
        dashboard: {
          title: 'Dashboard Finanziaria & Centrale Incassi',
          btnNewCharge: 'Nuovo Incasso',
          btnExportCsv: 'Esporta CSV',
          btnResetDemo: 'Ripristina Demo',
          currencyLabel: 'Valuta visualizzata',
          kpis: { balance: 'Saldo Consolidato', received: 'Incassi Regolati', pending: 'In Attesa / Transito', reconciliation: 'Tasso di Riconciliazione' },
          ledger: { title: 'Registro Incassi & Fatturazione', searchPlaceholder: 'Cerca cliente, riferimento, P.IVA/Tax ID...', filterStatusAll: 'Tutti gli stati', filterMethodAll: 'Tutti i metodi', colRef: 'Riferimento / Cliente', colMethod: 'Metodo di Pagamento', colDue: 'Scadenza', colAmount: 'Importo Netto', colStatus: 'Stato', colActions: 'Azioni', actionPay: 'Dettagli / Paga', actionReceipt: 'Ricevuta', actionDelete: 'Rimuovi' },
          status: { paid: 'Regolato', pending: 'In attesa', processing: 'In verifica' }
        },
        chargeModal: { title: 'Nuovo Incasso / Fattura', submitBtn: 'Emetti e Genera Pagamento' },
        checkoutModal: { copyBtn: 'Copia', copiedBtn: 'Copiato!', simulateBtn: 'Conferma Regolamento', printBtn: 'Stampa / PDF' }
      },
      modules: {
        tabs: { treasury: 'Tesoreria & Incassi', consignado: 'Credito & Cessione', equities: 'Azioni & Portafoglio' },
        consignado: {
          title: 'Simulatore Credito, Margine & Surroga',
          formTitle: 'Simula Operazione / Nuovo Contratto',
          btnRegister: 'Registra Contratto',
          btnPortability: 'Simula Surroga / Portabilità',
          marginOk: 'Entro il limite di legge',
          marginExceeded: 'Supera il margine consentito'
        },
        equities: {
          title: 'Desk Azioni, Portafoglio Globale & Dividendi',
          orderTitle: 'Scheda Ordine (Acquisto / Vendita)',
          sideBuy: 'Acquisto',
          sideSell: 'Vendita',
          btnExecute: 'Esegui Ordine',
          btnCreditDividends: 'Accredita Dividendi in Tesoreria'
        }
      },
      compliance: {
        navCompliance: 'Compliance',
        eyebrow: '05B · Governance Regolamentare & Leggi Finanziarie Mondiali',
        title: 'Architettura conforme alle norme finanziarie del paese selezionato.'
      },
      contact: {
        eyebrow: '06 · Contatto Esclusivo',
        title: 'Avvia un dialogo riservato con i nostri partner.'
      },
      jurisdiction: {
        selectorBtnLabel: 'Paese / Regole',
        modalEyebrow: 'Giurisdizione Globale · 248 Paesi e Territori (ISO 3166-1)',
        modalTitle: 'Seleziona Paese e Regole Finanziarie',
        modalSub: 'Sistemi di pagamento, valuta, imposte, soglie AML/KYC, credito, borsa e privacy si adattano istantaneamente.',
        searchPlaceholder: 'Cerca paese, endonimo, capitale, ISO o valuta (es. Italia, Roma, Deutschland, JPY)...',
        filterAll: 'Tutte (248)',
        filterSovereign: 'Stati Sovrani',
        filterTerritory: 'Hub Finanziari / Territori',
        filterRestricted: 'EDD / Sanzioni / Restrizioni',
        activeLabel: 'Giurisdizione Attiva',
        officialLangHint: 'Lingua ufficiale disponibile:',
        switchLangBtn: 'Usa lingua ufficiale',
        profileTitle: 'Profilo Regolamentare della Giurisdizione Attiva',
        lblEndonym: 'Nome Nativo (Endonimo)',
        lblCapital: 'Capitale/i Ufficiale/i',
        lblLanguages: 'Lingue Ufficiali & Scrittura',
        lblCurrency: 'Valuta Ufficiale (ISO 4217)',
        lblCentralBank: 'Banca Centrale',
        lblRegulator: 'Autorità di Vigilanza Mercati',
        lblFiu: 'Unità di Informazione Finanziaria (UIF)',
        lblPrivacy: 'Normativa Privacy & Dati',
        lblTaxReporting: 'Trasparenza Fiscale Internazionale',
        lblAmlThreshold: 'Soglia AML / EDD Locale',
        lblSanctions: 'Stato GAFI / Sanzioni',
        lblPaymentRails: 'Canali di Pagamento Locali',
        lblExchange: 'Borsa & Ciclo di Regolamento',
        lblCreditLaw: 'Regime Credito & Soglia Usura',
        sanctionBannerTitle: 'Restrizione Bancaria / Sanzioni Internazionali Attive',
        shariaToggle: 'Modalità Finanza Islamica (Sharia · Murabaha / Zero-Riba)',
        shariaActiveBadge: 'Sharia Compliant · Margine Murabaha (Zero-Riba)',
        usuryWarning: 'Il tasso simulato supera il tasso soglia usura della giurisdizione.',
        taxIdInvalid: 'Formato codice fiscale / Tax ID non valido per il paese selezionato.',
        wireBlockedError: 'I bonifici SWIFT sono bloccati per sanzioni OFAC/ONU o restrizioni bancarie.',
        statusSovereign: 'Sovrano',
        statusTerritory: 'Territorio / Hub',
        statusLimited: 'Riconoscimento Limitato',
        fxOffline: 'Cambio rif. ISO 4217',
        fxLive: 'Cambio sincronizzato',
        toastCountryChanged: 'Regole finanziarie aggiornate per:'
      }
    },

    zh: {
      htmlLang: 'zh-CN',
      dir: 'ltr',
      meta: {
        title: 'VALMONT PRIVATE | 全球财富管理、资金司库与金融合规平台',
        description: 'Valmont Private — 独立家族办公室与全球金融系统，全面适配世界各国支付、税务、反洗钱、信贷与证券法规。'
      },
      common: {
        skipLink: '跳至主要内容',
        openMenu: '打开菜单',
        closeMenu: '关闭菜单',
        closeModal: '关闭窗口',
        langSelectorLabel: '选择语言',
        exploreDossier: '查看详情',
        readAnalysis: '阅读完整分析',
        privateDesk: '私人顾问台',
        optional: '（选填）'
      },
      nav: {
        home: '首页',
        about: '关于我们',
        aboutFull: '关于我们',
        solutions: '解决方案',
        solutionsFull: '核心方案',
        philosophy: '理念',
        philosophyFull: '投资理念',
        differentials: '优势',
        insights: '市场洞察',
        insightsFull: '市场洞察',
        contact: '私密咨询',
        drawerCta: '预约私密会谈'
      },
      hero: {
        eyebrow: '财富管理 · 联合家族办公室 · 全球合规咨询',
        titleHtml: '为缔造<em>百年基业</em>的远见者打造全球金融架构。',
        subtitle: '智能资金司库、跨境结算与全球合规引擎——自由选择国家与语言，自动遵循当地金融监管规则。',
        ctaPrimary: '探索解决方案',
        ctaSecondary: '预约专属会谈',
        presenceLabel: '全球布局',
        scrollCue: '向下探索'
      },
      platform: {
        navPlatform: '金融系统',
        navPortalBtn: '资金门户',
        eyebrow: '05 · 全球司库与收款系统',
        title: '一体化司库管理与本地支付通道平台。',
        dashboard: {
          title: '财务司库仪表盘与收款中心',
          btnNewCharge: '新建收款',
          btnExportCsv: '导出 CSV',
          btnResetDemo: '重置演示',
          currencyLabel: '显示货币',
          kpis: { balance: '合并余额', received: '已结算收款', pending: '待收 / 在途', reconciliation: '对账完成率' },
          ledger: { title: '收款与结算台账', searchPlaceholder: '搜索客户、参考号、税号...', filterStatusAll: '全部状态', filterMethodAll: '全部方式', colRef: '参考号 / 客户', colMethod: '收款方式', colDue: '到期日', colAmount: '净额', colStatus: '状态', colActions: '操作', actionPay: '收款 / 详情', actionReceipt: '电子回单', actionDelete: '删除' },
          status: { paid: '已结算', pending: '待支付', processing: '合规审核中' }
        },
        chargeModal: { title: '新建收款 / 账单', submitBtn: '签发账单并生成支付' },
        checkoutModal: { copyBtn: '复制信息', copiedBtn: '已复制！', simulateBtn: '确认收款（模拟结算）', printBtn: '打印 / 保存 PDF' }
      },
      modules: {
        tabs: { treasury: '司库与收款', consignado: '信贷与融资', equities: '股票与投资组合' },
        consignado: {
          title: '信贷额度、合规利率与转贷模拟器',
          formTitle: '测算融资方案 / 登记合同',
          btnRegister: '登记信贷合同',
          btnPortability: '模拟转贷优化',
          marginOk: '符合法定负债率上限',
          marginExceeded: '超出法定额度限制'
        },
        equities: {
          title: '全球股票交易台、持仓与股息管理',
          orderTitle: '执行委托单（买入 / 卖出）',
          sideBuy: '买入',
          sideSell: '卖出',
          btnExecute: '执行交易委托',
          btnCreditDividends: '将股息划入司库账户'
        }
      },
      compliance: {
        navCompliance: '全球合规',
        eyebrow: '05B · 监管治理与世界金融法律',
        title: '完全契合所选国家金融法规与监管框架。'
      },
      contact: {
        eyebrow: '06 · 私密联系',
        title: '与我们的合伙人开启高度保密的对话。'
      },
      jurisdiction: {
        selectorBtnLabel: '国家 / 规则',
        modalEyebrow: '全球司法管辖区 · 248 个国家与地区 (ISO 3166-1)',
        modalTitle: '选择国家与金融监管规则',
        modalSub: '支付通道、本币、税率、反洗钱/KYC 门槛、信贷利率上限、本地交易所与数据隐私法将立即同步切换。',
        searchPlaceholder: '搜索国家、本地原名、首都、ISO 代码或货币（如：中国、日本、Deutschland、CHF、开曼）...',
        filterAll: '全部 (248)',
        filterSovereign: '主权国家',
        filterTerritory: '金融中心 / 地区',
        filterRestricted: 'EDD / 制裁 / 受限',
        activeLabel: '当前管辖区',
        officialLangHint: '可用的官方界面语言：',
        switchLangBtn: '切换至官方语言',
        profileTitle: '当前司法管辖区监管档案',
        lblEndonym: '本地原名（内名）',
        lblCapital: '官方首都',
        lblLanguages: '官方语言与文字',
        lblCurrency: '官方货币 (ISO 4217)',
        lblCentralBank: '中央银行 / 金融管理局',
        lblRegulator: '证券监管机构与适当性',
        lblFiu: '金融情报机构 (AML/FIU)',
        lblPrivacy: '数据隐私法律',
        lblTaxReporting: '国际税务透明机制',
        lblAmlThreshold: '本地反洗钱 / EDD 阈值',
        lblSanctions: 'FATF / 制裁评级',
        lblPaymentRails: '本地支付清算通道',
        lblExchange: '证券交易所与交收周期',
        lblCreditLaw: '信贷法规与法定利率上限',
        sanctionBannerTitle: '国际制裁 / 跨境银行通道受限提示',
        shariaToggle: '伊斯兰金融模式（伊斯兰教法 · 成本加成 Murabaha / 零利息）',
        shariaActiveBadge: '符合伊斯兰教法 · 固定利润 Murabaha（零利息）',
        usuryWarning: '模拟利率已超过该管辖区的法定利率上限。',
        taxIdInvalid: '所选国家的税号/证件格式无效。',
        wireBlockedError: '因 OFAC/联合国制裁或代理行限制，该地区跨境 SWIFT 汇款已受限。',
        statusSovereign: '主权国家',
        statusTerritory: '地区 / 金融中心',
        statusLimited: '有限承认地区',
        fxOffline: 'ISO 4217 参考汇率',
        fxLive: '实时同步汇率',
        toastCountryChanged: '已切换金融规则至：'
      }
    },

    ja: {
      htmlLang: 'ja-JP',
      dir: 'ltr',
      meta: {
        title: 'VALMONT PRIVATE | グローバル資産管理・トレジャリー＆金融コンプライアンス',
        description: 'Valmont Private — 世界248の国・地域の金融法規、通貨、決済網、税制、AML/KYCに即時対応するプライベート・ファイナンス基盤。'
      },
      common: {
        skipLink: 'メインコンテンツへスキップ',
        openMenu: 'メニューを開く',
        closeMenu: 'メニューを閉じる',
        closeModal: '閉じる',
        langSelectorLabel: '言語を選択',
        exploreDossier: '詳細を見る',
        readAnalysis: 'レポートを読む',
        privateDesk: 'プライベートデスク',
        optional: '（任意）'
      },
      nav: {
        home: 'ホーム',
        about: '会社概要',
        aboutFull: '会社概要',
        solutions: 'ソリューション',
        solutionsFull: 'ソリューション',
        philosophy: '理念',
        philosophyFull: '経営理念',
        differentials: '強み',
        insights: 'マーケット洞察',
        insightsFull: 'マーケット洞察',
        contact: 'お問い合わせ',
        drawerCta: '個別相談を予約する'
      },
      hero: {
        eyebrow: 'ウェルス・マネジメント · ファミリーオフィス · 規制アドバイザリー',
        titleHtml: '次世代の<em>偉大な資産</em>を築くためのグローバル金融戦略。',
        subtitle: '国と言語を選択するだけで、現地の決済システム、通貨、税制、AML/KYC、融資規制、株式市場ルールへ即座に適合。',
        ctaPrimary: 'ソリューションを見る',
        ctaSecondary: '個別相談を予約',
        presenceLabel: 'グローバル拠点',
        scrollCue: '詳細を見る'
      },
      platform: {
        navPlatform: '金融システム',
        navPortalBtn: '資金ポータル',
        eyebrow: '05 · グローバル・トレジャリー＆決済システム',
        title: '各国の決済インフラに対応した統合トレジャリー基盤。',
        dashboard: {
          title: 'トレジャリー・ダッシュボード＆収納管理',
          btnNewCharge: '新規請求作成',
          btnExportCsv: 'CSV出力',
          btnResetDemo: 'デモ初期化',
          currencyLabel: '表示通貨',
          kpis: { balance: '連結残高', received: '決済完了額', pending: '未収・処理中', reconciliation: '消込完了率' },
          ledger: { title: '請求・入金元帳', searchPlaceholder: '顧客名・参照番号・法人番号で検索...', filterStatusAll: '全ステータス', filterMethodAll: '全決済手段', colRef: '参照番号 / 顧客', colMethod: '決済手段', colDue: '支払期日', colAmount: '純額', colStatus: '状態', colActions: '操作', actionPay: '決済 / 詳細', actionReceipt: '領収書', actionDelete: '削除' },
          status: { paid: '決済済', pending: '未決済', processing: '審査中' }
        },
        chargeModal: { title: '新規請求・受取の発行', submitBtn: '請求発行・決済情報生成' },
        checkoutModal: { copyBtn: 'コピー', copiedBtn: 'コピー完了', simulateBtn: '着金確認（決済シミュレーション）', printBtn: '印刷 / PDF保存' }
      },
      modules: {
        tabs: { treasury: 'トレジャリー・決済', consignado: '融資・クレジット', equities: '株式・ポートフォリオ' },
        consignado: {
          title: '融資枠・法定上限金利・借換シミュレーター',
          formTitle: '融資シミュレーション / 契約登録',
          btnRegister: '契約を登録',
          btnPortability: '借換（リファイナンス）試算',
          marginOk: '法定返済比率・総量規制内',
          marginExceeded: '法定上限を超過しています'
        },
        equities: {
          title: 'グローバル株式デスク・保有資産・配当管理',
          orderTitle: '発注チケット（買付 / 売却）',
          sideBuy: '買付',
          sideSell: '売却',
          btnExecute: '注文を実行',
          btnCreditDividends: '配当金をトレジャリーへ入金'
        }
      },
      compliance: {
        navCompliance: 'コンプライアンス',
        eyebrow: '05B · 規制ガバナンス＆世界各国の金融法規',
        title: '選択された国・地域の金融法規に完全準拠するアーキテクチャ。'
      },
      contact: {
        eyebrow: '06 · プライベート相談',
        title: 'パートナーとの機密性の高いご相談を開始してください。'
      },
      jurisdiction: {
        selectorBtnLabel: '国・規制ルール',
        modalEyebrow: 'グローバル法域 · 248の国と地域 (ISO 3166-1)',
        modalTitle: '国・地域および金融ルールを選択',
        modalSub: '決済網、通貨、税制、AML/KYC基準額、融資上限金利、証券取引所、個人情報保護法が即座に切り替わります。',
        searchPlaceholder: '国名、現地語名、首都、ISOコード、通貨で検索（例：日本、東京、Deutschland、JPY、ケイマン）...',
        filterAll: 'すべて (248)',
        filterSovereign: '主権国家',
        filterTerritory: '金融ハブ・地域',
        filterRestricted: 'EDD・制裁・制限地域',
        activeLabel: '適用中の法域',
        officialLangHint: '利用可能な公用語UI：',
        switchLangBtn: '公用語に切替',
        profileTitle: '適用中法域の規制プロファイル',
        lblEndonym: '現地語表記（エンドニム）',
        lblCapital: '首都',
        lblLanguages: '公用語・文字体系',
        lblCurrency: '法定通貨 (ISO 4217)',
        lblCentralBank: '中央銀行・通貨当局',
        lblRegulator: '証券監督当局・適合性原則',
        lblFiu: '金融情報機関 (AML/FIU)',
        lblPrivacy: '個人情報保護法制',
        lblTaxReporting: '国際税務報告基準',
        lblAmlThreshold: '現地 AML / EDD 基準額',
        lblSanctions: 'FATF・国際制裁ステータス',
        lblPaymentRails: '現地決済インフラ',
        lblExchange: '証券取引所・決済サイクル',
        lblCreditLaw: '融資法制・上限金利規制',
        sanctionBannerTitle: '国際制裁または銀行送金制限が適用されています',
        shariaToggle: 'イスラム金融モード（シャリア・ムラーバハ / 無利子）',
        shariaActiveBadge: 'シャリア準拠・ムラーバハ固定利益（無利子）',
        usuryWarning: '試算金利が当該法域の法定上限金利を超過しています。',
        taxIdInvalid: '選択された国の税務番号（Tax ID）形式が正しくありません。',
        wireBlockedError: 'OFAC・国連制裁または銀行制限により国際SWIFT送金は制限されています。',
        statusSovereign: '主権国家',
        statusTerritory: '地域・金融ハブ',
        statusLimited: '限定的承認地域',
        fxOffline: 'ISO 4217 基準為替',
        fxLive: '最新為替同期済',
        toastCountryChanged: '金融ルールを適用しました：'
      }
    },

    ar: {
      htmlLang: 'ar-SA',
      dir: 'rtl',
      meta: {
        title: 'VALMONT PRIVATE | إدارة الثروات والخزينة العالمية والامتثال المالي',
        description: 'Valmont Private — منصة مالية عالمية متوافقة مع القوانين المالية والبنكية والضريبية والشرعية لجميع دول العالم.'
      },
      common: {
        skipLink: 'الانتقال إلى المحتوى الرئيسي',
        openMenu: 'فتح القائمة',
        closeMenu: 'إغلاق القائمة',
        closeModal: 'إغلاق النافذة',
        langSelectorLabel: 'اختر اللغة',
        exploreDossier: 'استكشف الملف',
        readAnalysis: 'اقرأ التحليل الكامل',
        privateDesk: 'المكتب الخاص',
        optional: '(اختياري)'
      },
      nav: {
        home: 'الرئيسية',
        about: 'من نحن',
        aboutFull: 'من نحن',
        solutions: 'الحلول',
        solutionsFull: 'حلولنا المالية',
        philosophy: 'الفلسفة',
        philosophyFull: 'فلسفتنا',
        differentials: 'المزايا',
        insights: 'تحليلات السوق',
        insightsFull: 'تحليلات السوق',
        contact: 'تواصل خاص',
        drawerCta: 'احجز جلسة استشارية خاصة'
      },
      hero: {
        eyebrow: 'إدارة الثروات · المكاتب العائلية · الاستشارات التنظيمية',
        titleHtml: 'استراتيجية مالية عالمية لمن يبنون <em>إرثاً مستداماً</em>.',
        subtitle: 'منصة خزينة واستثمار متكاملة تتكيف تلقائياً مع أنظمة الدفع والعملات والضرائب وقوانين الامتثال والتمويل الإسلامي لكل دولة.',
        ctaPrimary: 'استكشف حلولنا',
        ctaSecondary: 'احجز محادثة حصرية',
        presenceLabel: 'التواجد الدولي',
        scrollCue: 'استكشف'
      },
      platform: {
        navPlatform: 'النظام المالي',
        navPortalBtn: 'بوابة الخزينة',
        eyebrow: '05 · نظام الخزينة والتحصيل العالمي',
        title: 'منصة خزينة موحدة وقنوات دفع محلية لكل دولة.',
        dashboard: {
          title: 'لوحة التحكم المالية ومركز التحصيل',
          btnNewCharge: 'فاتورة جديدة',
          btnExportCsv: 'تصدير CSV',
          btnResetDemo: 'إعادة ضبط',
          currencyLabel: 'عملة العرض',
          kpis: { balance: 'الرصيد الموحد', received: 'المتحصلات المسوّاة', pending: 'قيد التحصيل', reconciliation: 'نسبة التسوية' },
          ledger: { title: 'سجل التحصيل والفواتير', searchPlaceholder: 'ابحث بالعميل أو المرجع أو الرقم الضريبي...', filterStatusAll: 'جميع الحالات', filterMethodAll: 'جميع الوسائل', colRef: 'المرجع / العميل', colMethod: 'وسيلة الدفع', colDue: 'الاستحقاق', colAmount: 'صافي المبلغ', colStatus: 'الحالة', colActions: 'الإجراءات', actionPay: 'دفع / تفاصيل', actionReceipt: 'إيصال', actionDelete: 'حذف' },
          status: { paid: 'تمت التسوية', pending: 'قيد الانتظار', processing: 'قيد المراجعة' }
        },
        chargeModal: { title: 'إصدار مطالبة / فاتورة جديدة', submitBtn: 'إصدار الفاتورة وتوليد الدفع' },
        checkoutModal: { copyBtn: 'نسخ البيانات', copiedBtn: 'تم النسخ!', simulateBtn: 'تأكيد التسوية', printBtn: 'طباعة / PDF' }
      },
      modules: {
        tabs: { treasury: 'الخزينة والمدفوعات', consignado: 'التمويل والائتمان', equities: 'الأسهم والمحفظة' },
        consignado: {
          title: 'حاسبة التمويل والهامش وإعادة الهيكلة',
          formTitle: 'محاكاة التمويل / تسجيل عقد جديد',
          btnRegister: 'تسجيل العقد',
          btnPortability: 'محاكاة نقل المديونية',
          marginOk: 'ضمن الحد النظامي للاستقطاع',
          marginExceeded: 'يتجاوز الحد النظامي المسموح به'
        },
        equities: {
          title: 'مكتب الأسهم والمحفظة العالمية والتوزيعات',
          orderTitle: 'تذكرة تنفيذ الأوامر (شراء / بيع)',
          sideBuy: 'شراء',
          sideSell: 'بيع',
          btnExecute: 'تنفيذ الأمر',
          btnCreditDividends: 'إيداع التوزيعات في الخزينة'
        }
      },
      compliance: {
        navCompliance: 'الامتثال',
        eyebrow: '05B · الحوكمة التنظيمية والقوانين المالية العالمية',
        title: 'بنية متوافقة بالكامل مع القوانين المالية للدولة المختارة.'
      },
      contact: {
        eyebrow: '06 · تواصل حصري',
        title: 'ابدأ محادثة سرية مع شركائنا التنفيذيين.'
      },
      jurisdiction: {
        selectorBtnLabel: 'الدولة / القوانين',
        modalEyebrow: 'الاختصاص القضائي العالمي · 248 دولة وإقليماً (ISO 3166-1)',
        modalTitle: 'اختر الدولة والقواعد المالية',
        modalSub: 'تتكيف أنظمة الدفع والعملة والضرائب وحدود مكافحة غسل الأموال وقواعد التمويل والأسواق المالية والخصوصية فوراً مع الدولة المختارة.',
        searchPlaceholder: 'ابحث بالدولة أو الاسم الأصلي أو العاصمة أو رمز ISO أو العملة (مثال: السعودية، الرياض، SAR، سويسرا)...',
        filterAll: 'الكل (248)',
        filterSovereign: 'دول ذات سيادة',
        filterTerritory: 'مراكز مالية / أقاليم',
        filterRestricted: 'عناية معززة / عقوبات / قيود',
        activeLabel: 'الدولة النشطة',
        officialLangHint: 'اللغة الرسمية المتاحة للواجهة:',
        switchLangBtn: 'استخدام اللغة الرسمية',
        profileTitle: 'الملف التنظيمي للدولة النشطة',
        lblEndonym: 'الاسم المحلي الأصلي',
        lblCapital: 'العاصمة الرسمية',
        lblLanguages: 'اللغات الرسمية والكتابة',
        lblCurrency: 'العملة الرسمية (ISO 4217)',
        lblCentralBank: 'البنك المركزي / السلطة النقدية',
        lblRegulator: 'هيئة السوق المالية والملاءمة',
        lblFiu: 'وحدة التحريات المالية (AML/FIU)',
        lblPrivacy: 'نظام حماية البيانات الشخصية',
        lblTaxReporting: 'الشفافية الضريبية الدولية',
        lblAmlThreshold: 'حد العناية المعززة (AML / EDD)',
        lblSanctions: 'تصنيف FATF والعقوبات',
        lblPaymentRails: 'أنظمة الدفع المحلية',
        lblExchange: 'البورصة ودورة التسوية',
        lblCreditLaw: 'نظام التمويل والحد النظامي',
        sanctionBannerTitle: 'تقييد مصرفي أو عقوبات دولية سارية',
        shariaToggle: 'وضع التمويل الإسلامي (متوافق مع الشريعة · مرابحة بدون ربا)',
        shariaActiveBadge: 'متوافق مع الشريعة · هامش ربح مرابحة (بدون ربا)',
        usuryWarning: 'النسبة المحاكاة تتجاوز الحد النظامي المسموح به في هذه الدولة.',
        taxIdInvalid: 'تنسيق الرقم الضريبي أو الهوية غير صالح للدولة المختارة.',
        wireBlockedError: 'التحويلات الدولية SWIFT مقيدة بموجب عقوبات دولية أو قيود مصرفية لهذه الجهة.',
        statusSovereign: 'دولة ذات سيادة',
        statusTerritory: 'إقليم / مركز مالي',
        statusLimited: 'اعتراف محدود',
        fxOffline: 'أسعار صرف ISO 4217',
        fxLive: 'أسعار صرف محدّثة',
        toastCountryChanged: 'تم تحديث القواعد المالية لـ:'
      }
    }
  };

  if (window.VALMONT_I18N) {
    // Attach jurisdiction UI labels to existing PT / EN / ES
    ['pt', 'en', 'es'].forEach((l) => {
      if (window.VALMONT_I18N[l]) {
        window.VALMONT_I18N[l].dir = 'ltr';
        window.VALMONT_I18N[l].jurisdiction = JURISDICTION_UI[l];
      }
    });

    // Register FR, DE, IT, ZH, JA, AR merged cleanly over EN fallback
    const enBase = window.VALMONT_I18N.en;
    Object.entries(EXTRA_LANGS).forEach(([code, pack]) => {
      window.VALMONT_I18N[code] = deepMerge(enBase, pack);
    });
  }
})();
