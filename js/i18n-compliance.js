/**
 * VALMONT PRIVATE — Global Financial Compliance & Legal Translations (PT / EN / ES)
 * Covers FATF/AML, Basel III, ISO 20022, PCI-DSS v4.0, DORA, PSD2 SCA, MiFID II,
 * FATCA/CRS, LGPD/GDPR, and Brazilian BACEN / CVM / COAF regulations.
 */

(() => {
  const COMPLIANCE_I18N = {
    pt: {
      navCompliance: 'Compliance',
      eyebrow: '05B · Governança Regulatória & Leis Financeiras Mundiais',
      title: 'Arquitetura alinhada às leis do sistema financeiro global.',
      intro: 'Operamos sob rigorosos padrões prudenciais, cambiais, tributários e de proteção de dados exigidos pelos principais reguladores do Brasil, Europa, Suíça e Estados Unidos.',
      filters: {
        all: 'Todos os Marcos',
        global: 'Padrões Globais',
        brazil: 'Brasil (BACEN · CVM)',
        europe: 'Europa & Suíça',
        usa: 'Estados Unidos'
      },
      cards: [
        {
          region: 'global',
          code: 'FATF / GAFI · COAF · BSA',
          title: 'Prevenção à Lavagem de Dinheiro (PLD/AML & KYC)',
          laws: '40 Recomendações FATF · Lei nº 9.613/1998 (Brasil) · USA PATRIOT / OFAC',
          desc: 'Identificação rigorosa do beneficiário final (KYC/UBO), triagem contra listas restritivas internacionais, monitoramento de atipicidades e diligência reforçada (EDD) para operações de alto valor.'
        },
        {
          region: 'brazil',
          code: 'BACEN · ISO 20022 · PSD2',
          title: 'Arranjos de Pagamento, PIX & Marco do Câmbio',
          laws: 'Lei nº 12.865/2013 · Res. BCB nº 1/2020 (PIX) · Lei nº 14.286/2021 · PSD2 SCA',
          desc: 'Conformidade integral para liquidação instantânea PIX, boletos registrados, câmbio cross-border estruturado em ISO 20022 e Autenticação Forte do Cliente (SCA) em transações eletrônicas.'
        },
        {
          region: 'europe',
          code: 'PCI-DSS v4.0 · DORA · CMN 4.893',
          title: 'Segurança de Cartões & Resiliência Operacional',
          laws: 'PCI-DSS v4.0.1 · Regulamento DORA (UE 2022/2554) · Res. CMN nº 4.893/2021',
          desc: 'Tokenização de meios de pagamento, criptografia de ponta a ponta, gestão de continuidade de negócios, trilha de auditoria imutável e governança de riscos cibernéticos.'
        },
        {
          region: 'global',
          code: 'BASEL III · CVM 175 · MiFID II',
          title: 'Solidez Prudencial & Proteção ao Investidor',
          laws: 'Acordo de Basileia III (BCBS) · Res. CVM nº 175/2022 · MiFID II · FINMA FinSA',
          desc: 'Segregação patrimonial, transparência integral de custos e taxas (CET), adequação ao perfil do investidor (suitability) e governança fiduciária livre de conflitos.'
        },
        {
          region: 'usa',
          code: 'FATCA · CRS / OCDE',
          title: 'Transparência Fiscal Internacional',
          laws: 'FATCA (IRS / EUA) · Common Reporting Standard (OCDE) · e-Financeira',
          desc: 'Classificação de residência fiscal (TIN/CPF/CNPJ) na emissão de recebíveis internacionais, aderência à troca automática de informações fiscais e relatórios auditáveis.'
        },
        {
          region: 'europe',
          code: 'LGPD · GDPR · FADP',
          title: 'Privacidade de Dados & Sigilo Bancário',
          laws: 'LGPD (Lei nº 13.709/2018) · GDPR (UE 2016/679) · LC nº 105/2001 · Swiss FADP',
          desc: 'Consentimento explícito do titular, minimização de coleta, controle granular de privacidade, retenção legal controlada e sigilo estrito sobre informações financeiras.'
        }
      ],
      treasuryExtras: {
        taxIdLabel: 'CPF / CNPJ / Tax ID (KYC) *',
        taxIdPlaceholder: 'Ex.: 12.345.678/0001-90 ou EIN/TIN',
        jurisdictionLabel: 'Jurisdição Fiscal (CRS/FATCA) *',
        jurisdictions: {
          BR: 'Brasil (BACEN / COAF)',
          CH: 'Suíça (FINMA / CRS)',
          US: 'Estados Unidos (FATCA / FinCEN)',
          EU: 'União Europeia (PSD2 / MiFID II)',
          UK: 'Reino Unido (FCA / CRS)'
        },
        summaryTax: 'IOF / Tributo Est.',
        isoLabel: 'ISO 20022 EndToEndId',
        amlLabel: 'Triagem PLD / AML',
        amlLow: 'KYC OK · Risco Padrão',
        amlEdd: 'EDD · Monitoramento COAF/FATF',
        scaTitle: 'Autenticação Forte (PSD2 SCA · CMN 4.893)',
        scaCheck: 'Confirmo a verificação de identidade do pagador (KYC) e autorizo a liquidação auditável desta operação.',
        scaRequired: 'Confirme a verificação SCA / Compliance antes de liquidar a operação.',
        auditTitle: 'Trilha de Auditoria & Compliance (DORA · Basel III)',
        auditSub: 'Registro cronológico imutável de emissões, triagens AML/KYC e liquidações',
        auditEmpty: 'Nenhum evento registrado nesta sessão.',
        colCompliance: 'Compliance / ISO'
      },
      contactConsentHtml: 'Declaro que li e concordo com a <button type="button" class="inline-legal-link" data-open-legal="privacy">Política de Privacidade (LGPD / GDPR)</button> e autorizo o contato confidencial da Valmont Private.',
      contactConsentError: 'É necessário aceitar a Política de Privacidade (LGPD / GDPR) para enviar.',
      cookieBanner: {
        title: 'Privacidade & Governança de Dados (LGPD · GDPR)',
        text: 'Utilizamos armazenamento local estritamente necessário para preservar sua preferência de idioma e simular o painel financeiro com segurança, sem rastreamento publicitário de terceiros.',
        essentialBtn: 'Apenas Essenciais',
        acceptBtn: 'Aceitar e Prosseguir',
        policyLink: 'Ler Política de Privacidade'
      },
      footerLinks: {
        privacy: 'Privacidade (LGPD/GDPR)',
        aml: 'Política PLD/AML (FATF/COAF)',
        regulatory: 'Divulgação Regulatória (CVM/MiFID II)',
        preferences: 'Preferências de Privacidade'
      },
      legalDocs: {
        privacy: {
          eyebrow: 'LGPD (Lei 13.709/2018) · GDPR (UE 2016/679) · Swiss FADP',
          title: 'Política de Privacidade & Proteção de Dados',
          lead: 'A Valmont Private trata dados pessoais e patrimoniais sob os mais elevados padrões internacionais de confidencialidade, segurança cibernética e conformidade legal.',
          sections: [
            'Base Legal & Finalidade: Coletamos exclusivamente os dados necessários para atendimento institucional, diligência pré-contratual, obrigações legais de PLD/FT (Lei nº 9.613/1998) e sigilo bancário (LC nº 105/2001).',
            'Armazenamento neste Protótipo: As simulações financeiras do Valmont Treasury OS e a escolha de idioma permanecem exclusivamente no navegador do usuário (localStorage), sem envio a servidores de terceiros.',
            'Direitos do Titular: Em conformidade com a LGPD e o GDPR, o titular pode solicitar confirmação, acesso, correção, portabilidade ou eliminação de dados mediante solicitação ao Encarregado (DPO) em dpo@valmontcapital.com.br.'
          ]
        },
        aml: {
          eyebrow: 'FATF / GAFI · COAF (Lei 9.613/98) · BSA / OFAC',
          title: 'Política de Prevenção à Lavagem de Dinheiro (PLD/AML & KYC)',
          lead: 'Adotamos uma abordagem baseada em risco (Risk-Based Approach) alinhada às 40 Recomendações do GAFI/FATF e às normas do Banco Central e da CVM.',
          sections: [
            'Conheça Seu Cliente (KYC & UBO): Todo mandato exige identificação documental (CPF, CNPJ ou Tax ID internacional), comprovação de origem lícita dos recursos e mapeamento da cadeia societária até o beneficiário final.',
            'Diligência Reforçada (EDD): Operações de elevado valor, transações cross-border (SWIFT/Wire), contas Escrow ou vínculos com Pessoas Politicamente Expostas (PEP) passam por revisão sênior de Compliance.',
            'Monitoramento & Reporte: Transações atípicas são registradas na trilha de auditoria e reportadas às Unidades de Inteligência Financeira competentes (COAF, FinCEN, MROS) na forma da lei.'
          ]
        },
        regulatory: {
          eyebrow: 'BACEN · CVM Res. 175 · MiFID II · Basel III · FATCA/CRS',
          title: 'Divulgação Regulatória & Transparência Financeira',
          lead: 'Transparência integral sobre custos, riscos, jurisdições e natureza institucional deste ambiente digital.',
          sections: [
            'Ambiente de Demonstração: O painel Valmont Treasury OS apresentado nesta página opera em modo protótipo demonstrativo; valores, chaves PIX, boletos e dados SWIFT exibidos são ilustrativos e não movimentam fundos reais.',
            'Transparência de Custos (CET / MiFID II): Todas as simulações exibem valor bruto, taxa operacional, estimativa tributária/cambial (IOF conforme Lei nº 14.286/2021) e valor líquido antes da confirmação.',
            'Independência & Suitability: Mandatos reais de gestão patrimonial, investimentos e câmbio são celebrados mediante contratos formais, análise de perfil de risco (suitability) e cumprimento integral das normas da CVM, BACEN, SEC e FINMA.'
          ]
        }
      }
    },

    en: {
      navCompliance: 'Compliance',
      eyebrow: '05B · Regulatory Governance & Global Financial Law',
      title: 'Architecture aligned with international financial regulations.',
      intro: 'We operate under stringent prudential, payment, tax-transparency, and data-privacy frameworks mandated by premier regulators across Brazil, Europe, Switzerland, and the United States.',
      filters: {
        all: 'All Frameworks',
        global: 'Global Standards',
        brazil: 'Brazil (BACEN · CVM)',
        europe: 'Europe & Switzerland',
        usa: 'United States'
      },
      cards: [
        {
          region: 'global',
          code: 'FATF · COAF · BSA / OFAC',
          title: 'Anti-Money Laundering & KYC (AML/CFT)',
          laws: 'FATF 40 Recommendations · Brazil Law 9.613/1998 · USA PATRIOT Act · OFAC',
          desc: 'Strict ultimate beneficial owner (KYC/UBO) verification, global sanctions screening, transaction anomaly monitoring, and Enhanced Due Diligence (EDD) for high-value flows.'
        },
        {
          region: 'brazil',
          code: 'BACEN · ISO 20022 · PSD2',
          title: 'Payment Rails, Instant PIX & FX Framework',
          laws: 'Brazil Law 12.865/2013 · BCB Res. 1/2020 (PIX) · FX Law 14.286/2021 · PSD2 SCA',
          desc: 'Full alignment with regulated instant payments, registered clearing, ISO 20022 cross-border structured messaging, and Strong Customer Authentication (SCA) for electronic settlements.'
        },
        {
          region: 'europe',
          code: 'PCI-DSS v4.0 · DORA · CMN 4.893',
          title: 'Card Security & Digital Operational Resilience',
          laws: 'PCI-DSS v4.0.1 · EU DORA (2022/2554) · CMN Res. 4.893/2021',
          desc: 'End-to-end card tokenization, cryptographic data protection, operational resilience governance, immutable audit logging, and third-party ICT risk controls.'
        },
        {
          region: 'global',
          code: 'BASEL III · CVM 175 · MiFID II',
          title: 'Prudential Soundness & Investor Protection',
          laws: 'Basel III (BCBS) · CVM Res. 175/2022 · EU MiFID II · Swiss FINMA FinSA',
          desc: 'Asset segregation, upfront fee and total-cost transparency, investor suitability governance, and conflict-free fiduciary oversight.'
        },
        {
          region: 'usa',
          code: 'FATCA · OECD CRS',
          title: 'Cross-Border Tax Transparency',
          laws: 'U.S. FATCA (IRS) · OECD Common Reporting Standard · Automatic Exchange (AEOI)',
          desc: 'Tax-residency and Tax ID (TIN/CPF/CNPJ) capture at receivable issuance, cross-border reporting readiness, and auditable tax-withholding estimates.'
        },
        {
          region: 'europe',
          code: 'LGPD · GDPR · FADP',
          title: 'Data Privacy & Banking Secrecy',
          laws: 'Brazil LGPD (Law 13.709/2018) · EU GDPR (2016/679) · Swiss FADP',
          desc: 'Explicit data-subject consent, data minimization, granular privacy controls, controlled legal retention, and strict financial confidentiality.'
        }
      ],
      treasuryExtras: {
        taxIdLabel: 'Tax ID / CPF / CNPJ / EIN (KYC) *',
        taxIdPlaceholder: 'e.g., US-EIN 98-7654321 or CNPJ',
        jurisdictionLabel: 'Tax Jurisdiction (CRS/FATCA) *',
        jurisdictions: {
          BR: 'Brazil (BACEN / COAF)',
          CH: 'Switzerland (FINMA / CRS)',
          US: 'United States (FATCA / FinCEN)',
          EU: 'European Union (PSD2 / MiFID II)',
          UK: 'United Kingdom (FCA / CRS)'
        },
        summaryTax: 'Est. FX Tax / IOF',
        isoLabel: 'ISO 20022 EndToEndId',
        amlLabel: 'AML / KYC Screening',
        amlLow: 'KYC Verified · Standard Risk',
        amlEdd: 'EDD · FATF/COAF Review',
        scaTitle: 'Strong Customer Authentication (PSD2 SCA)',
        scaCheck: 'I confirm payer identity verification (KYC) and authorize auditable settlement of this transaction.',
        scaRequired: 'Please confirm SCA / Compliance verification before settling.',
        auditTitle: 'Regulatory Audit Trail (DORA · Basel III)',
        auditSub: 'Immutable chronological log of issuances, AML/KYC screenings, and settlements',
        auditEmpty: 'No compliance events logged in this session yet.',
        colCompliance: 'Compliance / ISO'
      },
      contactConsentHtml: 'I acknowledge and accept the <button type="button" class="inline-legal-link" data-open-legal="privacy">Privacy Policy (LGPD / GDPR)</button> and authorize confidential contact by Valmont Private.',
      contactConsentError: 'You must accept the Privacy Policy (LGPD / GDPR) to proceed.',
      cookieBanner: {
        title: 'Privacy & Data Governance (LGPD · GDPR)',
        text: 'We use strictly necessary browser storage to preserve your language selection and run the financial prototype locally, with zero third-party advertising trackers.',
        essentialBtn: 'Essential Only',
        acceptBtn: 'Accept & Continue',
        policyLink: 'Read Privacy Policy'
      },
      footerLinks: {
        privacy: 'Privacy (LGPD/GDPR)',
        aml: 'AML/KYC Policy (FATF)',
        regulatory: 'Regulatory Disclosures (MiFID II/CVM)',
        preferences: 'Privacy Preferences'
      },
      legalDocs: {
        privacy: {
          eyebrow: 'GDPR (EU 2016/679) · LGPD (Brazil) · Swiss FADP',
          title: 'Privacy & Data Protection Policy',
          lead: 'Valmont Private processes personal and financial information under the highest international standards of confidentiality, cybersecurity, and statutory compliance.',
          sections: [
            'Legal Basis & Purpose: We collect only data strictly required for executive inquiries, pre-contractual due diligence, AML/CFT statutory obligations, and banking secrecy rules.',
            'Prototype Local Storage: Valmont Treasury OS simulations and language preferences remain strictly in your local browser storage and are never transmitted to external servers.',
            'Data Subject Rights: Under GDPR, LGPD, and Swiss FADP, you may request access, rectification, portability, or erasure by contacting our Data Protection Officer at dpo@valmontcapital.com.br.'
          ]
        },
        aml: {
          eyebrow: 'FATF 40 Recommendations · FinCEN / BSA · COAF · OFAC',
          title: 'Anti-Money Laundering & KYC Policy',
          lead: 'We enforce a rigorous Risk-Based Approach aligned with FATF standards, U.S. FinCEN/OFAC rules, Swiss FINMA AMLA, and Brazilian COAF regulations.',
          sections: [
            'Know Your Customer (KYC & UBO): Every mandate requires verified tax identification (TIN/EIN/CPF/CNPJ), source-of-wealth documentation, and beneficial ownership mapping.',
            'Enhanced Due Diligence (EDD): High-value flows, cross-border SWIFT wires, Escrow settlements, and Politically Exposed Persons (PEP) undergo senior compliance sign-off.',
            'Monitoring & Reporting: Anomalous patterns are recorded in our immutable audit trail and escalated to competent Financial Intelligence Units (FIUs) as required by law.'
          ]
        },
        regulatory: {
          eyebrow: 'Basel III · MiFID II · CVM Res. 175 · FATCA / CRS',
          title: 'Regulatory Disclosures & Cost Transparency',
          lead: 'Complete clarity regarding fees, regulatory alignment, jurisdictions, and the demonstrative nature of this web platform.',
          sections: [
            'Interactive Prototype Notice: The Valmont Treasury OS dashboard runs locally as an interactive demonstration; figures, PIX payloads, bank slips, and SWIFT instructions are illustrative and do not move real funds.',
            'Fee & Tax Transparency (MiFID II / BACEN): Every transaction preview discloses gross amount, processing fee, estimated cross-border FX tax (IOF where applicable), and net proceeds prior to execution.',
            'Fiduciary Governance: Live wealth management, investment, and FX mandates are governed by formal client agreements, suitability assessments, and applicable CVM, BACEN, SEC, and FINMA rules.'
          ]
        }
      }
    },

    es: {
      navCompliance: 'Cumplimiento',
      eyebrow: '05B · Gobernanza Regulatoria y Leyes Financieras Mundiales',
      title: 'Arquitectura alineada con las leyes del sistema financiero global.',
      intro: 'Operamos bajo estrictos estándares prudenciales, de pagos, transparencia fiscal y protección de datos exigidos por los principales reguladores de Brasil, Europa, Suiza y Estados Unidos.',
      filters: {
        all: 'Todos los Marcos',
        global: 'Estándares Globales',
        brazil: 'Brasil (BACEN · CVM)',
        europe: 'Europa y Suiza',
        usa: 'Estados Unidos'
      },
      cards: [
        {
          region: 'global',
          code: 'GAFI / FATF · COAF · BSA',
          title: 'Prevención de Lavado de Activos (PLA/AML y KYC)',
          laws: '40 Recomendaciones GAFI · Ley 9.613/1998 (Brasil) · USA PATRIOT / OFAC',
          desc: 'Identificación rigurosa del beneficiario final (KYC/UBO), filtrado contra listas sancionatorias internacionales, monitoreo de operaciones inusuales y debida diligencia reforzada (EDD).'
        },
        {
          region: 'brazil',
          code: 'BACEN · ISO 20022 · PSD2',
          title: 'Medios de Pago, PIX y Marco Cambiario',
          laws: 'Ley 12.865/2013 · Res. BCB 1/2020 (PIX) · Ley Cambiaria 14.286/2021 · PSD2 SCA',
          desc: 'Cumplimiento integral para liquidación instantánea PIX, cobros registrados, mensajería estructurada ISO 20022 en transferencias internacionales y Autenticación Reforzada (SCA).'
        },
        {
          region: 'europe',
          code: 'PCI-DSS v4.0 · DORA · CMN 4.893',
          title: 'Seguridad de Tarjetas y Resiliencia Operativa',
          laws: 'PCI-DSS v4.0.1 · Reglamento DORA (UE 2022/2554) · Res. CMN 4.893/2021',
          desc: 'Tokenización de tarjetas, cifrado de extremo a extremo, continuidad operativa, bitácora de auditoría inmutable y gestión de riesgos cibernéticos.'
        },
        {
          region: 'global',
          code: 'BASILEA III · CVM 175 · MiFID II',
          title: 'Solidez Prudencial y Protección al Inversor',
          laws: 'Basilea III (BCBS) · Res. CVM 175/2022 · MiFID II · FINMA FinSA',
          desc: 'Segregación patrimonial, transparencia total de comisiones y costos efectivos, evaluación de idoneidad (suitability) y gobernanza fiduciaria independiente.'
        },
        {
          region: 'usa',
          code: 'FATCA · CRS / OCDE',
          title: 'Transparencia Fiscal Internacional',
          laws: 'FATCA (IRS / EE. UU.) · Estándar Común de Reporte (OCDE / CRS)',
          desc: 'Registro de residencia e identificación fiscal (TIN/NIF/CNPJ) en cobros transfronterizos, cumplimiento del intercambio automático de información y estimación tributaria auditable.'
        },
        {
          region: 'europe',
          code: 'LGPD · GDPR · FADP',
          title: 'Privacidad de Datos y Secreto Bancario',
          laws: 'LGPD (Ley 13.709/2018) · RGPD/GDPR (UE 2016/679) · Swiss FADP',
          desc: 'Consentimiento expreso del titular, minimización de datos, preferencias granulares de privacidad, retención controlada y estricto secreto financiero.'
        }
      ],
      treasuryExtras: {
        taxIdLabel: 'ID Fiscal / NIF / CNPJ / TIN (KYC) *',
        taxIdPlaceholder: 'Ej.: 12.345.678/0001-90 o Tax ID',
        jurisdictionLabel: 'Jurisdicción Fiscal (CRS/FATCA) *',
        jurisdictions: {
          BR: 'Brasil (BACEN / COAF)',
          CH: 'Suiza (FINMA / CRS)',
          US: 'Estados Unidos (FATCA / FinCEN)',
          EU: 'Unión Europea (PSD2 / MiFID II)',
          UK: 'Reino Unido (FCA / CRS)'
        },
        summaryTax: 'Impuesto FX / IOF Est.',
        isoLabel: 'ISO 20022 EndToEndId',
        amlLabel: 'Evaluación PLA / AML',
        amlLow: 'KYC Verificado · Riesgo Estándar',
        amlEdd: 'EDD · Revisión GAFI/COAF',
        scaTitle: 'Autenticación Reforzada (PSD2 SCA)',
        scaCheck: 'Confirmo la verificación de identidad del pagador (KYC) y autorizo la liquidación auditable de esta operación.',
        scaRequired: 'Confirme la verificación SCA / Cumplimiento antes de liquidar.',
        auditTitle: 'Registro de Auditoría Regulatoria (DORA · Basilea III)',
        auditSub: 'Bitácora cronológica inmutable de emisiones, revisiones AML/KYC y liquidaciones',
        auditEmpty: 'Aún no hay eventos registrados en esta sesión.',
        colCompliance: 'Cumplimiento / ISO'
      },
      contactConsentHtml: 'Declaro haber leído y aceptado la <button type="button" class="inline-legal-link" data-open-legal="privacy">Política de Privacidad (LGPD / GDPR)</button> y autorizo el contacto confidencial de Valmont Private.',
      contactConsentError: 'Debe aceptar la Política de Privacidad (LGPD / GDPR) para continuar.',
      cookieBanner: {
        title: 'Privacidad y Gobernanza de Datos (LGPD · GDPR)',
        text: 'Utilizamos almacenamiento local estrictamente necesario para conservar su idioma y operar el prototipo financiero con seguridad, sin rastreadores publicitarios de terceros.',
        essentialBtn: 'Solo Esenciales',
        acceptBtn: 'Aceptar y Continuar',
        policyLink: 'Leer Política de Privacidad'
      },
      footerLinks: {
        privacy: 'Privacidad (LGPD/GDPR)',
        aml: 'Política PLA/AML (GAFI)',
        regulatory: 'Divulgación Regulatoria (MiFID II/CVM)',
        preferences: 'Preferencias de Privacidad'
      },
      legalDocs: {
        privacy: {
          eyebrow: 'RGPD/GDPR (UE) · LGPD (Brasil) · Swiss FADP',
          title: 'Política de Privacidad y Protección de Datos',
          lead: 'Valmont Private trata datos personales y patrimoniales bajo los más altos estándares internacionales de confidencialidad, ciberseguridad y cumplimiento legal.',
          sections: [
            'Base Legal y Finalidad: Recopilamos únicamente los datos necesarios para atención institucional, debida diligencia precontractual, obligaciones legales de PLA/FT y secreto bancario.',
            'Almacenamiento en el Prototipo: Las simulaciones de Valmont Treasury OS y su idioma preferido se almacenan exclusivamente en su navegador (localStorage), sin envío a terceros.',
            'Derechos del Titular: Conforme al GDPR y la LGPD, puede ejercer sus derechos de acceso, rectificación, portabilidad o supresión escribiendo a dpo@valmontcapital.com.br.'
          ]
        },
        aml: {
          eyebrow: '40 Recomendaciones GAFI/FATF · COAF · FinCEN / OFAC',
          title: 'Política de Prevención de Lavado de Activos (PLA/AML y KYC)',
          lead: 'Aplicamos un enfoque basado en riesgo alineado a las recomendaciones del GAFI/FATF, normas del Banco Central, CVM y reguladores internacionales.',
          sections: [
            'Conozca a su Cliente (KYC y UBO): Todo mandato exige identificación fiscal verificada (TIN/NIF/CNPJ), origen lícito de fondos e identificación del beneficiario final.',
            'Debida Diligencia Reforzada (EDD): Operaciones de alto monto, transferencias SWIFT internacionales, cuentas Escrow o vínculos con Personas Políticamente Expuestas (PEP) requieren aprobación sénior.',
            'Monitoreo y Reporte: Las operaciones inusuales se registran en la bitácora de auditoría y se reportan a las Unidades de Inteligencia Financiera competentes conforme a la ley.'
          ]
        },
        regulatory: {
          eyebrow: 'Basilea III · MiFID II · CVM Res. 175 · FATCA / CRS',
          title: 'Divulgación Regulatoria y Transparencia Financiera',
          lead: 'Claridad integral sobre costos, marcos legales, jurisdicciones y el carácter demostrativo de este prototipo.',
          sections: [
            'Aviso de Prototipo Interactivo: El panel Valmont Treasury OS opera localmente como demostración; los importes, códigos PIX, boletos y datos SWIFT son ilustrativos y no transfieren fondos reales.',
            'Transparencia de Costos (MiFID II / BACEN): Cada operación detalla monto bruto, comisión, impuesto cambiario estimado (IOF cuando corresponda) y monto neto antes de confirmar.',
            'Gobernanza Fiduciaria: Los mandatos reales de gestión patrimonial, inversión y cambio se formalizan mediante contratos, evaluación de perfil (suitability) y cumplimiento pleno ante CVM, BACEN, SEC y FINMA.'
          ]
        }
      }
    }
  };

  if (window.VALMONT_I18N) {
    ['pt', 'en', 'es'].forEach((lang) => {
      if (window.VALMONT_I18N[lang]) {
        window.VALMONT_I18N[lang].compliance = COMPLIANCE_I18N[lang];
      }
    });
  }
})();
