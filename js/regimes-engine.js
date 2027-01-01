/**
 * VALMONT PRIVATE — Global Financial Regulatory & Multicurrency Engine (3-Tier)
 * Resolves country-specific financial rules for all 248 jurisdictions in
 * window.VALMONT_JURISDICTIONS:
 *   Tier 1: Granular regulatory profiles for major economies & financial hubs
 *   Tier 2: Territory / monetary union inheritance with local regulatory overrides
 *   Tier 3: Universal ISO + regional bloc baseline + FATF/OFAC sanctions screening
 *
 * Covers ISO 4217 FX conversion (offline table + optional live API sync),
 * local payment rails, banking formats, Tax ID validators, AML/CTR/EDD limits,
 * credit/usury/Sharia Murabaha frameworks, equity exchanges/benchmarks/WHT,
 * and local data privacy laws.
 */

(() => {
  'use strict';

  const COUNTRY_STORAGE_KEY = 'valmont_country_v1';
  const FX_CACHE_KEY = 'valmont_fx_cache_v1';
  const FX_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

  const JURISDICTIONS = window.VALMONT_JURISDICTIONS || [];
  const CURRENCIES = window.VALMONT_CURRENCIES || { USD: ['$', 2, 1, 'US Dollar'] };
  const EXTRA_TIER1 = window.VALMONT_EXTRA_TIER1 || {};
  const COUNTRY_META = window.VALMONT_COUNTRY_FINANCE_META || {};
  const SUN_THU_SET = window.VALMONT_SUN_THU_BANKING || new Set();

  const BY_CODE = new Map();
  JURISDICTIONS.forEach((j) => BY_CODE.set(j.code, j));

  // Runtime USD-anchored FX table (initialized from embedded offline ISO 4217 table)
  const fxRatesPerUSD = {};
  Object.entries(CURRENCIES).forEach(([curr, meta]) => {
    fxRatesPerUSD[curr] = meta[2] || 1;
  });
  let fxSource = 'offline-reference';
  let fxUpdatedAt = '2027-01-01';

  /* ==========================================================================
     SANCTIONS, FATF HIGH-RISK & ISLAMIC FINANCE SETS
     ========================================================================== */
  const SANCTIONED_CODES = new Set(['KP', 'IR', 'SY', 'CU']);
  const ENHANCED_MONITORING_CODES = new Set([
    'MM', 'AF', 'YE', 'SD', 'SS', 'VE', 'RU', 'BY', 'LY', 'SO', 'HT', 'CD',
    'LB', 'IQ', 'NG', 'ZA', 'KE', 'CM', 'VN', 'PH', 'ML', 'BF', 'MZ', 'TZ',
    'NA', 'SN', 'BG', 'HR', 'MC', 'KY', 'VG', 'PA'
  ]);
  const SHARIA_COUNTRIES = new Set([
    'SA', 'AE', 'QA', 'BH', 'KW', 'OM', 'MY', 'BN', 'PK', 'ID', 'MV', 'JO', 'EG', 'MA', 'SD', 'AF', 'IR'
  ]);

  /* ==========================================================================
     TIER 1 — GRANULAR COUNTRY & FINANCIAL HUB PROFILES
     ========================================================================== */
  const TIER1_PROFILES = {
    BR: {
      centralBank: 'Banco Central do Brasil (BACEN)',
      securitiesRegulator: 'CVM · ANBIMA',
      fiu: 'COAF (UIF Brasil)',
      privacyLaw: { name: 'LGPD (Lei nº 13.709/2018)', code: 'LGPD', consentModel: 'opt-in' },
      taxReporting: 'CRS (OCDE) · e-Financeira · FATCA IGA',
      aml: { thresholdLocal: 50000, authority: 'COAF / Res. BCB 119', standard: 'Lei nº 9.613/1998 · FATF', scaProtocol: 'BACEN · Res. CMN 4.893 (2FA/Open Finance)', scaMandatory: true },
      taxId: { label: 'CPF / CNPJ (Receita Federal)', placeholder: '000.000.000-00 / 00.000.000/0001-00', regex: '^(\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2}|\\d{2}\\.?\\d{3}\\.?\\d{3}/?\\d{4}-?\\d{2})$', example: '18.420.915/0001-32' },
      paymentRails: {
        instant: { name: 'PIX Institucional', badge: 'D+0 · 24/7 BACEN', feePct: 0.0025, fixedUSD: 0, settlement: 'D+0 (Instantâneo)', railCode: 'PIX-SPI' },
        bankClearing: { name: 'Boleto Registrado (CIP)', badge: 'D+1 · FEBRABAN', feePct: 0, fixedUSD: 0.72, settlement: 'D+1 (CIP)', railCode: 'BOLETO-CIP' },
        card: { name: 'Cartão Corporate & Link', badge: 'Até 12x · PCI-DSS', feePct: 0.0219, fixedUSD: 0, settlement: 'D+2 (PCI 4.0)', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'ISPB · Agência · Conta · Chave PIX', f1Label: 'ISPB / Banco', f1Val: '60701190 · Valmont Private Brasil', f2Label: 'Chave PIX / Conta', f2Val: 'treasury@valmontcapital.com.br · Ag 0001 / CC 84100-9' }
      },
      taxes: { txTaxName: 'IOF Cambial (Lei 14.286)', domesticTxTaxPct: 0, crossBorderTaxPct: 0.0038, creditTaxName: 'IOF Crédito (0,38% + diário)', creditFixedPct: 0.0038, creditDailyPct: 0.000082 },
      credit: {
        effectiveRateLabel: 'CET Anual (BACEN)',
        legalFramework: 'BACEN · Res. CMN 5.057 · CNPS',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.26,
        facilities: [
          { key: 'inss', name: 'INSS (Dataprev · Teto CNPS · Margem 35%+10%)', short: 'INSS', channel: 'Dataprev · Meu INSS', rateMonth: 0.0166, marginRatio: 0.35, maxTerm: 84 },
          { key: 'siape', name: 'Servidor Público Federal (SIAPE / SOUGOV)', short: 'SIAPE', channel: 'SIAPE · SOUGOV', rateMonth: 0.0155, marginRatio: 0.35, maxTerm: 96 },
          { key: 'econsignado', name: 'eConsignado Privado CLT (eSocial / FGTS Digital)', short: 'eConsignado CLT', channel: 'eSocial · FGTS Digital', rateMonth: 0.0189, marginRatio: 0.35, maxTerm: 60 },
          { key: 'lombard', name: 'Crédito Lombard (Garantia de Ativos / Private)', short: 'Lombard Private', channel: 'Custódia B3 / Private', rateMonth: 0.0118, marginRatio: 0.60, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'B3 (Brasil, Bolsa, Balcão)',
        benchmarkName: 'Ibovespa',
        riskFreeName: 'CDI',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CVM Res. 30 / Res. 175',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'Emolumentos B3 (0,03%)',
        dividendWhtPct: 0,
        jcpWhtPct: 0.15,
        capitalGainsTaxPct: 0.15,
        hasJcp: true,
        localStocks: [
          { ticker: 'ITUB4', name: 'Itaú Unibanco PN', market: 'B3', currency: 'BRL', price: 36.85, dy: 0.072 },
          { ticker: 'VALE3', name: 'Vale S.A. ON', market: 'B3', currency: 'BRL', price: 61.40, dy: 0.094 },
          { ticker: 'PETR4', name: 'Petrobras PN', market: 'B3', currency: 'BRL', price: 38.90, dy: 0.138 },
          { ticker: 'WEGE3', name: 'WEG S.A. ON', market: 'B3', currency: 'BRL', price: 54.20, dy: 0.016 },
          { ticker: 'BOVA11', name: 'iShares Ibovespa ETF', market: 'B3', currency: 'BRL', price: 128.50, dy: 0.0 }
        ]
      }
    },

    US: {
      centralBank: 'Federal Reserve System (Fed)',
      securitiesRegulator: 'SEC · FINRA · CFTC',
      fiu: 'FinCEN (U.S. Treasury)',
      privacyLaw: { name: 'GLBA · CCPA / CPRA', code: 'GLBA / CCPA', consentModel: 'opt-out' },
      taxReporting: 'FATCA (IRS Form W-9 / W-8BEN) · 1099',
      aml: { thresholdLocal: 10000, authority: 'FinCEN / BSA · OFAC', standard: 'Bank Secrecy Act · USA PATRIOT Act', scaProtocol: 'FFIEC MFA · NACHA Verification', scaMandatory: true },
      taxId: { label: 'SSN / EIN / ITIN (IRS)', placeholder: '12-3456789 (EIN) / 123-45-6789 (SSN)', regex: '^(\\d{2}-?\\d{7}|\\d{3}-?\\d{2}-?\\d{4}|EIN\\s*\\d{2}-?\\d{7})$', example: '98-7412055' },
      paymentRails: {
        instant: { name: 'FedNow / RTP Instant', badge: 'T+0 · 24/7 Fed', feePct: 0.0015, fixedUSD: 0.45, settlement: 'T+0 (FedNow/TCH)', railCode: 'FEDNOW' },
        bankClearing: { name: 'ACH / Fedwire Transfer', badge: 'T+1 · NACHA', feePct: 0.001, fixedUSD: 1.5, settlement: 'T+1 (NACHA ACH)', railCode: 'ACH-FEDWIRE' },
        card: { name: 'Corporate Card (3DS2)', badge: '1x / Revolving · PCI 4.0', feePct: 0.0245, fixedUSD: 0.30, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: false },
        bankAccountFormat: { label: 'ABA Routing · Account · Fedwire', f1Label: 'ABA Routing Number', f1Val: '021000021 · Valmont Private US NA', f2Label: 'Account / Fedwire', f2Val: 'Acct 8840129044 · New York, NY' }
      },
      taxes: { txTaxName: 'IRS Cross-Border WHT / Exempt', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'No Federal Credit Tax (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (TILA / Reg Z)',
        legalFramework: 'Truth in Lending Act (TILA) · CFPB',
        maxDtiRatio: 0.43,
        usuryCapAnnualPct: 0.36,
        facilities: [
          { key: 'sbloc', name: 'Securities-Backed Line (SBLOC / Lombard)', short: 'SBLOC Private', channel: 'DTC / Prime Custody', rateMonth: 0.0056, marginRatio: 0.65, maxTerm: 60 },
          { key: 'payroll', name: 'Employer-Sponsored Payroll Credit', short: 'Payroll Credit', channel: 'ACH Payroll Direct', rateMonth: 0.0079, marginRatio: 0.36, maxTerm: 60 },
          { key: 'personal', name: 'Executive Term Facility (TILA)', short: 'Executive Term', channel: 'Fedwire / CFPB Reg Z', rateMonth: 0.0092, marginRatio: 0.43, maxTerm: 72 },
          { key: 'refi', name: 'Refinancing & Rate Reduction', short: 'Refinancing', channel: 'Open Banking / FDX', rateMonth: 0.0068, marginRatio: 0.43, maxTerm: 84 }
        ]
      },
      equities: {
        exchange: 'NYSE · NASDAQ',
        benchmarkName: 'S&P 500',
        riskFreeName: 'SOFR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'SEC Reg BI · FINRA Rule 2111',
        exchangeFeePct: 0.0001,
        exchangeFeeLabel: 'SEC & FINRA TAF (0.01%)',
        dividendWhtPct: 0.15,
        capitalGainsTaxPct: 0.20,
        hasJcp: false,
        localStocks: [
          { ticker: 'AAPL', name: 'Apple Inc.', market: 'NASDAQ', currency: 'USD', price: 248.40, dy: 0.0045 },
          { ticker: 'MSFT', name: 'Microsoft Corp.', market: 'NASDAQ', currency: 'USD', price: 446.20, dy: 0.0072 },
          { ticker: 'NVDA', name: 'NVIDIA Corp.', market: 'NASDAQ', currency: 'USD', price: 142.80, dy: 0.0003 },
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.50, dy: 0.0132 },
          { ticker: 'SCHD', name: 'Schwab US Dividend Equity', market: 'NYSE', currency: 'USD', price: 84.10, dy: 0.0365 }
        ]
      }
    },

    CH: {
      centralBank: 'Swiss National Bank (SNB / BNS)',
      securitiesRegulator: 'FINMA (FinSA / FinIA)',
      fiu: 'MROS (Money Laundering Reporting Office)',
      privacyLaw: { name: 'Swiss FADP (revDSG 2023)', code: 'Swiss FADP', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS (AEOI) · FATCA Model 2',
      aml: { thresholdLocal: 15000, authority: 'FINMA / MROS (AMLA)', standard: 'Swiss AMLA (GwG) · CDB 20', scaProtocol: 'FINMA Strong Authentication (2FA)', scaMandatory: true },
      taxId: { label: 'UID / AHV-Nr. (Swiss Tax ID)', placeholder: 'CHE-123.456.789 / 756.1234.5678.90', regex: '^(CHE-?\\d{3}\\.?\\d{3}\\.?\\d{3}|756\\.?\\d{4}\\.?\\d{4}\\.?\\d{2})$', example: 'CHE-419.820.311' },
      paymentRails: {
        instant: { name: 'SIC Instant / TWINT', badge: 'T+0 · 24/7 SNB', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (SIC5 ISO 20022)', railCode: 'SIC-INST' },
        bankClearing: { name: 'Swiss QR-Bill (ISO 20022)', badge: 'T+1 · SIX Interbank', feePct: 0, fixedUSD: 0.50, settlement: 'T+1 (SIX SIC)', railCode: 'CH-QRBILL' },
        card: { name: 'Private Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.0185, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Swiss IBAN · QR-IBAN · BIC', f1Label: 'Swiss IBAN (Zurich)', f1Val: 'CH93 0076 2011 6238 5295 7', f2Label: 'BIC / Clearing (SIC)', f2Val: 'VLMTSZCHXXX · Bahnhofstrasse 42' }
      },
      taxes: { txTaxName: 'Swiss Stamp Duty (Stempelabgabe)', domesticTxTaxPct: 0, crossBorderTaxPct: 0.0015, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effektivzins / APR (KKG)',
        legalFramework: 'Swiss Consumer Credit Act (KKG) · FINMA',
        maxDtiRatio: 0.33,
        usuryCapAnnualPct: 0.12,
        facilities: [
          { key: 'lombard', name: 'Swiss Private Lombard Credit', short: 'Lombard CH', channel: 'SIX SIS Custody LTV', rateMonth: 0.0029, marginRatio: 0.70, maxTerm: 60 },
          { key: 'kkg', name: 'KKG Regulated Credit (Max 12% p.a.)', short: 'KKG Credit', channel: 'ZEK / IKO Clearing', rateMonth: 0.0058, marginRatio: 0.33, maxTerm: 60 },
          { key: 'mortgage', name: 'SARON Private Real Estate Facility', short: 'SARON Facility', channel: 'Swiss Land Registry', rateMonth: 0.0022, marginRatio: 0.33, maxTerm: 84 },
          { key: 'refi', name: 'Cross-Border Refinancing', short: 'Refinancing', channel: 'SIC / ISO 20022', rateMonth: 0.0042, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'SIX Swiss Exchange',
        benchmarkName: 'SMI',
        riskFreeName: 'SARON',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FINMA FinSA (FIDLEG)',
        exchangeFeePct: 0.00075,
        exchangeFeeLabel: 'Swiss Stamp Duty (0.075%)',
        dividendWhtPct: 0.35,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'NESN.SW', name: 'Nestlé S.A.', market: 'SIX', currency: 'CHF', price: 86.40, dy: 0.035 },
          { ticker: 'NOVN.SW', name: 'Novartis AG', market: 'SIX', currency: 'CHF', price: 97.20, dy: 0.034 },
          { ticker: 'UBSG.SW', name: 'UBS Group AG', market: 'SIX', currency: 'CHF', price: 29.85, dy: 0.026 },
          { ticker: 'CSSMI.SW', name: 'iShares SMI ETF (CH)', market: 'SIX', currency: 'CHF', price: 132.10, dy: 0.028 }
        ]
      }
    },

    GB: {
      centralBank: 'Bank of England (BoE)',
      securitiesRegulator: 'FCA · PRA',
      fiu: 'UKFIU (National Crime Agency)',
      privacyLaw: { name: 'UK GDPR & Data Protection Act 2018', code: 'UK GDPR', consentModel: 'opt-in' },
      taxReporting: 'HMRC CRS · UK-US FATCA IGA',
      aml: { thresholdLocal: 10000, authority: 'FCA / NCA (MLR 2017)', standard: 'Money Laundering Regs 2017 · POCA', scaProtocol: 'FCA Strong Customer Authentication (SCA)', scaMandatory: true },
      taxId: { label: 'UTR / NINO / Company No. (HMRC)', placeholder: '10-digit UTR / AB123456C (NINO)', regex: '^(\\d{10}|[A-Z]{2}\\d{6}[A-D]|GB\\d{9}|[A-Z0-9]{8})$', example: '4829104752' },
      paymentRails: {
        instant: { name: 'Faster Payments (FPS)', badge: 'T+0 · 24/7 Pay.UK', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (FPS Real-Time)', railCode: 'UK-FPS' },
        bankClearing: { name: 'BACS / CHAPS Clearing', badge: 'T+1 · Bank of England', feePct: 0, fixedUSD: 1.0, settlement: 'T+1 (CHAPS ISO 20022)', railCode: 'UK-CHAPS' },
        card: { name: 'Corporate Card (FCA SCA)', badge: '3DS2 · PCI-DSS v4.0', feePct: 0.0195, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Sort Code · Account · UK IBAN', f1Label: 'Sort Code / Account', f1Val: '20-32-53 · Acct 84109921', f2Label: 'UK IBAN / BIC', f2Val: 'GB29 VLMK 2032 5384 1099 21 · VLMKGB2L' }
      },
      taxes: { txTaxName: 'UK VAT Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Representative APR (FCA CONC)',
        legalFramework: 'FCA Consumer Duty · Consumer Credit Act',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.29,
        facilities: [
          { key: 'lombard', name: 'Mayfair Lombard Private Credit', short: 'Lombard UK', channel: 'CREST Custody LTV', rateMonth: 0.0049, marginRatio: 0.65, maxTerm: 60 },
          { key: 'conc', name: 'FCA Regulated Executive Loan', short: 'FCA Credit', channel: 'Open Banking UK', rateMonth: 0.0072, marginRatio: 0.40, maxTerm: 60 },
          { key: 'payroll', name: 'Salary-Linked Credit Facility', short: 'Salary Facility', channel: 'FPS / BACS', rateMonth: 0.0064, marginRatio: 0.35, maxTerm: 48 },
          { key: 'refi', name: 'Debt Consolidation & Switching', short: 'FCA Switching', channel: 'Current Account Switch', rateMonth: 0.0058, marginRatio: 0.40, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'London Stock Exchange (LSE)',
        benchmarkName: 'FTSE 100',
        riskFreeName: 'SONIA',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FCA COBS · Consumer Duty',
        exchangeFeePct: 0.005,
        exchangeFeeLabel: 'UK Stamp Duty Reserve Tax (0.50%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0.20,
        hasJcp: false,
        localStocks: [
          { ticker: 'AZN.L', name: 'AstraZeneca plc', market: 'LSE', currency: 'GBP', price: 118.40, dy: 0.021 },
          { ticker: 'HSBA.L', name: 'HSBC Holdings plc', market: 'LSE', currency: 'GBP', price: 7.45, dy: 0.068 },
          { ticker: 'SHEL.L', name: 'Shell plc', market: 'LSE', currency: 'GBP', price: 26.80, dy: 0.041 },
          { ticker: 'ISF.L', name: 'iShares Core FTSE 100 ETF', market: 'LSE', currency: 'GBP', price: 8.22, dy: 0.038 }
        ]
      }
    },

    DE: {
      centralBank: 'ECB · Deutsche Bundesbank',
      securitiesRegulator: 'BaFin · ESMA',
      fiu: 'FIU Germany (Zoll)',
      privacyLaw: { name: 'GDPR (EU 2016/679) · BDSG', code: 'GDPR / BDSG', consentModel: 'opt-in' },
      taxReporting: 'EU DAC8 · OECD CRS · FATCA IGA',
      aml: { thresholdLocal: 10000, authority: 'BaFin / FIU · EU AMLA', standard: 'GwG · EU AMLD6 / AMLR', scaProtocol: 'EU PSD2 Strong Customer Auth (SCA)', scaMandatory: true },
      taxId: { label: 'Steuer-ID / USt-IdNr.', placeholder: 'DE123456789 / 11-digit Steuer-ID', regex: '^(DE\\d{9}|\\d{11})$', example: 'DE294810221' },
      paymentRails: {
        instant: { name: 'SEPA Instant (SCT Inst)', badge: 'T+0 · 10s ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (<10s TIPS)', railCode: 'SEPA-INST' },
        bankClearing: { name: 'SEPA Credit / Direct Debit (SDD)', badge: 'T+1 · EPC', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (TARGET2)', railCode: 'SEPA-SCT' },
        card: { name: 'Corporate Card (PSD2 SCA)', badge: '3DS2 · PCI-DSS v4.0', feePct: 0.0175, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'SEPA IBAN · BIC', f1Label: 'German IBAN', f1Val: 'DE89 3704 0044 0532 0130 00', f2Label: 'BIC / SWIFT', f2Val: 'VLMTDEFFXXX · Frankfurt am Main' }
      },
      taxes: { txTaxName: 'EU Financial Services Exempt (0%)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effektiver Jahreszins (TAEG/CCD2)',
        legalFramework: 'EU CCD2 (2023/2225) · BGB §491',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.18,
        facilities: [
          { key: 'lombard', name: 'Wertpapierkredit (Lombard)', short: 'Lombard DE', channel: 'Clearstream Custody', rateMonth: 0.0041, marginRatio: 0.60, maxTerm: 60 },
          { key: 'ccd2', name: 'Verbraucherkredit (EU CCD2)', short: 'EU CCD2', channel: 'SCHUFA · SEPA', rateMonth: 0.0059, marginRatio: 0.35, maxTerm: 72 },
          { key: 'corporate', name: 'Mittelstand Betriebsmittelkredit', short: 'Corporate DE', channel: 'SEPA ISO 20022', rateMonth: 0.0048, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Umschuldung (Portability)', short: 'Umschuldung', channel: 'PSD2 Open Banking', rateMonth: 0.0052, marginRatio: 0.35, maxTerm: 84 }
        ]
      },
      equities: {
        exchange: 'Xetra / Börse Frankfurt',
        benchmarkName: 'DAX 40',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'EU MiFID II · BaFin WpHG',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'Xetra Trading & Clearing (0.05%)',
        dividendWhtPct: 0.26375,
        capitalGainsTaxPct: 0.26375,
        hasJcp: false,
        localStocks: [
          { ticker: 'SAP.DE', name: 'SAP SE', market: 'Xetra', currency: 'EUR', price: 238.50, dy: 0.011 },
          { ticker: 'SIE.DE', name: 'Siemens AG', market: 'Xetra', currency: 'EUR', price: 194.20, dy: 0.026 },
          { ticker: 'ALV.DE', name: 'Allianz SE', market: 'Xetra', currency: 'EUR', price: 298.80, dy: 0.047 },
          { ticker: 'EXS1.DE', name: 'iShares Core DAX ETF', market: 'Xetra', currency: 'EUR', price: 171.40, dy: 0.024 }
        ]
      }
    },

    FR: {
      centralBank: 'ECB · Banque de France',
      securitiesRegulator: 'AMF · ACPR · ESMA',
      fiu: 'TRACFIN',
      privacyLaw: { name: 'GDPR (EU 2016/679) · Loi Informatique (CNIL)', code: 'GDPR / CNIL', consentModel: 'opt-in' },
      taxReporting: 'EU DAC8 · OECD CRS · FATCA IGA',
      aml: { thresholdLocal: 10000, authority: 'TRACFIN / ACPR · EU AMLA', standard: 'Code Monétaire et Financier · AMLD6', scaProtocol: 'EU PSD2 SCA (DSP2)', scaMandatory: true },
      taxId: { label: 'SIREN / SIRET / NIF', placeholder: 'FR12345678901 / 9-digit SIREN', regex: '^(FR[A-Z0-9]{2}\\d{9}|\\d{9}|\\d{13}|\\d{14})$', example: 'FR42819204512' },
      paymentRails: {
        instant: { name: 'SEPA Instant (Virement Instantané)', badge: 'T+0 · 10s ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (<10s TIPS)', railCode: 'SEPA-INST' },
        bankClearing: { name: 'SEPA SCT / Prélèvement SDD', badge: 'T+1 · EPC', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (SEPA)', railCode: 'SEPA-SCT' },
        card: { name: 'Carte Corporate (DSP2 SCA)', badge: '3DS2 · CB / Visa / MC', feePct: 0.0175, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'IBAN Français · BIC', f1Label: 'IBAN (Paris)', f1Val: 'FR76 3000 6000 0112 3456 7890 189', f2Label: 'BIC / SWIFT', f2Val: 'VLMTFRPPXXX · Place Vendôme' }
      },
      taxes: { txTaxName: 'Exonéré TVA (Services Financiers)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exonéré (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TAEG (Taux d\'usure Banque de France)',
        legalFramework: 'HCSF · Taux d\'usure · EU CCD2',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.21,
        facilities: [
          { key: 'lombard', name: 'Crédit Lombard Privé (Nantissement)', short: 'Lombard FR', channel: 'Euroclear France', rateMonth: 0.0040, marginRatio: 0.60, maxTerm: 60 },
          { key: 'ccd2', name: 'Crédit Personnel (Loi Lagarde / CCD2)', short: 'Crédit FR', channel: 'SEPA · FICP', rateMonth: 0.0056, marginRatio: 0.35, maxTerm: 72 },
          { key: 'immo', name: 'Financement Patrimonial HCSF (35%)', short: 'Patrimonial', channel: 'Banque de France', rateMonth: 0.0033, marginRatio: 0.35, maxTerm: 84 },
          { key: 'refi', name: 'Rachat de Crédit (Portabilité)', short: 'Rachat Crédit', channel: 'DSP2 Open Banking', rateMonth: 0.0049, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Euronext Paris',
        benchmarkName: 'CAC 40',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'AMF · EU MiFID II',
        exchangeFeePct: 0.003,
        exchangeFeeLabel: 'Taxe Transactions Financières FTT (0,30%)',
        dividendWhtPct: 0.25,
        capitalGainsTaxPct: 0.30,
        hasJcp: false,
        localStocks: [
          { ticker: 'MC.PA', name: 'LVMH Moët Hennessy', market: 'Euronext', currency: 'EUR', price: 668.00, dy: 0.020 },
          { ticker: 'TTE.PA', name: 'TotalEnergies SE', market: 'Euronext', currency: 'EUR', price: 59.40, dy: 0.054 },
          { ticker: 'AIR.PA', name: 'Airbus SE', market: 'Euronext', currency: 'EUR', price: 152.30, dy: 0.013 },
          { ticker: 'CAC.PA', name: 'Amundi CAC 40 ETF', market: 'Euronext', currency: 'EUR', price: 76.10, dy: 0.029 }
        ]
      }
    },

    IT: {
      centralBank: 'ECB · Banca d\'Italia',
      securitiesRegulator: 'CONSOB · ESMA',
      fiu: 'UIF (Unità di Informazione Finanziaria)',
      privacyLaw: { name: 'GDPR (EU 2016/679) · Garante Privacy', code: 'GDPR / Garante', consentModel: 'opt-in' },
      taxReporting: 'EU DAC8 · OECD CRS · FATCA IGA',
      aml: { thresholdLocal: 10000, authority: 'UIF Banca d\'Italia', standard: 'D.Lgs. 231/2007 · EU AMLD6', scaProtocol: 'EU PSD2 SCA', scaMandatory: true },
      taxId: { label: 'Codice Fiscale / Partita IVA', placeholder: 'IT12345678901 / RSSMRA85M01H501Z', regex: '^(IT\\d{11}|\\d{11}|[A-Z]{6}\\d{2}[A-Z]\\d{2}[A-Z]\\d{3}[A-Z])$', example: 'IT08419200961' },
      paymentRails: {
        instant: { name: 'SEPA Instant (Bonifico Istantaneo)', badge: 'T+0 · 10s ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (<10s TIPS)', railCode: 'SEPA-INST' },
        bankClearing: { name: 'SEPA / PagoPA / SDD', badge: 'T+1 · ABI', feePct: 0, fixedUSD: 0.45, settlement: 'T+1 (SEPA)', railCode: 'SEPA-IT' },
        card: { name: 'Carta Corporate (PSD2 SCA)', badge: '3DS2 · PCI-DSS v4.0', feePct: 0.0185, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'IBAN Italiano · BIC', f1Label: 'IBAN (Milano)', f1Val: 'IT60 X054 2811 1010 0000 0123 456', f2Label: 'BIC / SWIFT', f2Val: 'VLMTITMMXXX · Via Montenapoleone' }
      },
      taxes: { txTaxName: 'Esente IVA (Servizi Finanziari)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Imposta Sostitutiva (0,25%)', creditFixedPct: 0.0025, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TAEG (Tasso Soglia Usura BdI)',
        legalFramework: 'Banca d\'Italia · Legge 108/96 · Cessione del Quinto',
        maxDtiRatio: 0.20,
        usuryCapAnnualPct: 0.19,
        facilities: [
          { key: 'quinto', name: 'Cessione del Quinto (Stipendio / Pensione INPS 20%)', short: 'Cessione 1/5', channel: 'INPS · NoiPA', rateMonth: 0.0058, marginRatio: 0.20, maxTerm: 120 },
          { key: 'lombard', name: 'Credit Lombard Private', short: 'Lombard IT', channel: 'Monte Titoli Custody', rateMonth: 0.0042, marginRatio: 0.60, maxTerm: 60 },
          { key: 'ccd2', name: 'Prestito Personale (EU CCD2)', short: 'EU CCD2', channel: 'CRIF · SEPA', rateMonth: 0.0066, marginRatio: 0.35, maxTerm: 72 },
          { key: 'refi', name: 'Surroga & Portabilità (Legge Bersani)', short: 'Surroga IT', channel: 'Open Banking PSD2', rateMonth: 0.0050, marginRatio: 0.35, maxTerm: 84 }
        ]
      },
      equities: {
        exchange: 'Borsa Italiana (Euronext Milan)',
        benchmarkName: 'FTSE MIB',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CONSOB · EU MiFID II',
        exchangeFeePct: 0.001,
        exchangeFeeLabel: 'Tobin Tax IT / FTT (0,10%)',
        dividendWhtPct: 0.26,
        capitalGainsTaxPct: 0.26,
        hasJcp: false,
        localStocks: [
          { ticker: 'ISP.MI', name: 'Intesa Sanpaolo S.p.A.', market: 'Borsa IT', currency: 'EUR', price: 3.92, dy: 0.078 },
          { ticker: 'UCG.MI', name: 'UniCredit S.p.A.', market: 'Borsa IT', currency: 'EUR', price: 41.20, dy: 0.052 },
          { ticker: 'ENEL.MI', name: 'Enel S.p.A.', market: 'Borsa IT', currency: 'EUR', price: 6.95, dy: 0.064 },
          { ticker: 'RACE.MI', name: 'Ferrari N.V.', market: 'Borsa IT', currency: 'EUR', price: 424.00, dy: 0.006 }
        ]
      }
    },

    JP: {
      centralBank: 'Bank of Japan (BOJ / 日本銀行)',
      securitiesRegulator: 'JFSA (Financial Services Agency)',
      fiu: 'JAFIC (National Police Agency)',
      privacyLaw: { name: 'APPI (Act on Protection of Personal Information)', code: 'APPI', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · NTA FATCA IGA',
      aml: { thresholdLocal: 2000000, authority: 'JFSA / JAFIC', standard: 'Act on Prevention of Transfer of Criminal Proceeds', scaProtocol: 'JFSA 2FA · EMV 3DS2', scaMandatory: true },
      taxId: { label: 'My Number / Corporate Number (法人番号)', placeholder: '12-digit My Number / 13-digit Corporate No.', regex: '^(\\d{12}|\\d{13})$', example: '1010001084123' },
      paymentRails: {
        instant: { name: 'Zengin Instant / Kotora', badge: 'T+0 · 24/7 BOJ', feePct: 0.0012, fixedUSD: 0, settlement: 'T+0 (Zengin Core)', railCode: 'JP-ZENGIN' },
        bankClearing: { name: 'Furikomi / BOJ-NET', badge: 'T+1 · Zengin', feePct: 0, fixedUSD: 1.2, settlement: 'T+1 (BOJ-NET)', railCode: 'JP-FURIKOMI' },
        card: { name: 'Corporate Card (JCB/Visa/MC)', badge: '3DS2 Mandatory · METI', feePct: 0.025, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Zengin Bank Code · Branch · Account', f1Label: 'Bank / Branch (Tokyo)', f1Val: '0009 · Marunouchi 101', f2Label: 'Account / SWIFT', f2Val: 'Futsu 8410291 · VLMTJPJTXXX' }
      },
      taxes: { txTaxName: 'JCT (Consumption Tax Exempt Financial)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Inshi-zei (Stamp Duty 0.05%)', creditFixedPct: 0.0005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (Interest Rate Restriction Act)',
        legalFramework: 'Money Lending Business Act · 1/3 Income Cap',
        maxDtiRatio: 0.33,
        usuryCapAnnualPct: 0.15,
        facilities: [
          { key: 'lombard', name: 'Securities Collateral Loan (Lombard)', short: 'Lombard JP', channel: 'JASDEC Custody', rateMonth: 0.0021, marginRatio: 0.60, maxTerm: 60 },
          { key: 'salary', name: 'Sōryō Kisei Compliant Facility (Max 1/3 Income)', short: 'Sōryō Credit', channel: 'CIC / JICC Clearing', rateMonth: 0.0045, marginRatio: 0.33, maxTerm: 60 },
          { key: 'corporate', name: 'Corporate Treasury Working Capital', short: 'Corporate JP', channel: 'Zengin / BOJ-NET', rateMonth: 0.0025, marginRatio: 0.40, maxTerm: 84 },
          { key: 'refi', name: 'Refinancing (Karikae)', short: 'Karikae', channel: 'Open API JFSA', rateMonth: 0.0038, marginRatio: 0.33, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Tokyo Stock Exchange (TSE / JPX)',
        benchmarkName: 'Nikkei 225',
        riskFreeName: 'TONA',
        settlementCycle: 'T+2',
        suitabilityNorm: 'JFSA FIEA (Financial Instruments Act)',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'JPX / JASDEC Clearing (0.04%)',
        dividendWhtPct: 0.15315,
        capitalGainsTaxPct: 0.20315,
        hasJcp: false,
        localStocks: [
          { ticker: '7203.T', name: 'Toyota Motor Corp.', market: 'TSE', currency: 'JPY', price: 2740, dy: 0.031 },
          { ticker: '6758.T', name: 'Sony Group Corp.', market: 'TSE', currency: 'JPY', price: 3180, dy: 0.006 },
          { ticker: '8306.T', name: 'Mitsubishi UFJ Financial', market: 'TSE', currency: 'JPY', price: 1825, dy: 0.033 },
          { ticker: '1321.T', name: 'NEXT FUNDS Nikkei 225 ETF', market: 'TSE', currency: 'JPY', price: 40600, dy: 0.017 }
        ]
      }
    },

    CN: {
      centralBank: 'People\'s Bank of China (PBOC / 中国人民银行)',
      securitiesRegulator: 'CSRC · NFRA · SAFE',
      fiu: 'CAMLMAC (China AML Monitoring Center)',
      privacyLaw: { name: 'PIPL (Personal Information Protection Law)', code: 'PIPL', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · STA Reporting · SAFE FX Quota',
      aml: { thresholdLocal: 50000, authority: 'PBOC / CAMLMAC', standard: 'PRC Anti-Money Laundering Law (2025)', scaProtocol: 'PBOC Real-Name + SMS/Biometric 2FA', scaMandatory: true },
      taxId: { label: 'USCC / Resident ID (统一社会信用代码)', placeholder: '18-char USCC / Resident ID', regex: '^[0-9A-HJ-NPQRTUWXY]{18}$', example: '91310000MA1K38412X' },
      paymentRails: {
        instant: { name: 'CNAPS IBPS / e-CNY / Alipay', badge: 'T+0 · 24/7 PBOC', feePct: 0.002, fixedUSD: 0, settlement: 'T+0 (IBPS / e-CNY)', railCode: 'CN-IBPS' },
        bankClearing: { name: 'CIPS / HVPS Wire', badge: 'T+1 · PBOC/SAFE', feePct: 0.001, fixedUSD: 1.0, settlement: 'T+1 (CIPS ISO 20022)', railCode: 'CN-CIPS' },
        card: { name: 'UnionPay Corporate Link', badge: 'PCI-DSS · UnionPay', feePct: 0.016, fixedUSD: 0, settlement: 'T+1 (UnionPay)', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'CNAPS Code · Account · CIPS BIC', f1Label: 'CNAPS Routing (Shanghai)', f1Val: '104290003791 · Lujiazui Desk', f2Label: 'CIPS / SWIFT BIC', f2Val: 'VLMTCNSHXXX · RMB/FX Account' }
      },
      taxes: { txTaxName: 'PRC VAT Financial Services (6% on fee)', domesticTxTaxPct: 0.0006, crossBorderTaxPct: 0.0015, creditTaxName: 'Loan Stamp Duty (0.005%)', creditFixedPct: 0.00005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (LPR + Spread · PBOC)',
        legalFramework: 'PBOC LPR · Supreme Court 4x LPR Cap',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.148,
        facilities: [
          { key: 'lombard', name: 'Pledged Securities Credit (质押融资)', short: 'Pledged CN', channel: 'CSDC Custody', rateMonth: 0.0038, marginRatio: 0.55, maxTerm: 36 },
          { key: 'corporate', name: 'LPR-Linked Corporate Credit', short: 'LPR Credit', channel: 'PBOC Credit Registry', rateMonth: 0.0031, marginRatio: 0.40, maxTerm: 60 },
          { key: 'payroll', name: 'Salaried Consumer Facility', short: 'Consumer CN', channel: 'CNAPS Direct', rateMonth: 0.0046, marginRatio: 0.35, maxTerm: 48 },
          { key: 'refi', name: 'Debt Optimization (LPR Repricing)', short: 'LPR Reprice', channel: 'PBOC / NFRA', rateMonth: 0.0035, marginRatio: 0.40, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'SSE (Shanghai) · SZSE (Shenzhen)',
        benchmarkName: 'CSI 300',
        riskFreeName: 'SHIBOR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'CSRC Investor Suitability Rules',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'Stamp Duty Sell (0.05%) + CSDC',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: '600519.SS', name: 'Kweichow Moutai Co.', market: 'SSE', currency: 'CNY', price: 1520.00, dy: 0.034 },
          { ticker: '601318.SS', name: 'Ping An Insurance', market: 'SSE', currency: 'CNY', price: 54.60, dy: 0.045 },
          { ticker: '300750.SZ', name: 'CATL (Contemporary Amperex)', market: 'SZSE', currency: 'CNY', price: 262.00, dy: 0.019 },
          { ticker: '510300.SS', name: 'Huatai-PB CSI 300 ETF', market: 'SSE', currency: 'CNY', price: 4.02, dy: 0.022 }
        ]
      }
    },

    IN: {
      centralBank: 'Reserve Bank of India (RBI)',
      securitiesRegulator: 'SEBI',
      fiu: 'FIU-IND (Ministry of Finance)',
      privacyLaw: { name: 'DPDP Act 2023 (Digital Personal Data Protection)', code: 'DPDP Act', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · FEMA · FATCA IGA',
      aml: { thresholdLocal: 1000000, authority: 'FIU-IND / RBI (PMLA)', standard: 'PMLA 2002 · RBI KYC Master Direction', scaProtocol: 'RBI Mandatory 2FA (AFA / OTP)', scaMandatory: true },
      taxId: { label: 'PAN / GSTIN (Income Tax Dept.)', placeholder: 'ABCDE1234F (PAN) / 15-char GSTIN', regex: '^([A-Z]{5}\\d{4}[A-Z]|\\d{2}[A-Z]{5}\\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])$', example: 'AAACV8410K' },
      paymentRails: {
        instant: { name: 'UPI Institutional / IMPS', badge: 'T+0 · 24/7 NPCI', feePct: 0.001, fixedUSD: 0, settlement: 'T+0 (NPCI UPI)', railCode: 'IN-UPI' },
        bankClearing: { name: 'RTGS / NEFT Clearing', badge: 'T+0/T+1 · RBI', feePct: 0, fixedUSD: 0.30, settlement: 'T+0 (RBI RTGS)', railCode: 'IN-RTGS' },
        card: { name: 'Corporate Card (RuPay/Visa/MC)', badge: 'RBI Tokenized · 2FA', feePct: 0.019, fixedUSD: 0, settlement: 'T+1 (PCI 4.0)', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'IFSC · Account · UPI VPA', f1Label: 'IFSC / Account (Mumbai)', f1Val: 'VLMT0000401 · Acct 998100421088', f2Label: 'UPI VPA', f2Val: 'valmont.treasury@icici' }
      },
      taxes: { txTaxName: 'GST (18% on Financial Fees) · FEMA LRS', domesticTxTaxPct: 0.0004, crossBorderTaxPct: 0.002, creditTaxName: 'Stamp Duty (0.10%)', creditFixedPct: 0.001, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (RBI Key Fact Statement)',
        legalFramework: 'RBI Fair Practices Code · FEMA',
        maxDtiRatio: 0.45,
        usuryCapAnnualPct: 0.24,
        facilities: [
          { key: 'las', name: 'Loan Against Securities (LAS / Lombard)', short: 'LAS Private', channel: 'NSDL / CDSL Pledge', rateMonth: 0.0082, marginRatio: 0.50, maxTerm: 60 },
          { key: 'salary', name: 'Salaried Account Aggregator Credit', short: 'AA Credit', channel: 'RBI Account Aggregator', rateMonth: 0.0095, marginRatio: 0.45, maxTerm: 60 },
          { key: 'corporate', name: 'Working Capital Line (MCLR/Repo)', short: 'Repo Line', channel: 'RTGS / NeSL', rateMonth: 0.0079, marginRatio: 0.45, maxTerm: 48 },
          { key: 'refi', name: 'Balance Transfer (Zero Foreclosure Fee)', short: 'Balance Transfer', channel: 'RBI Digital Lending', rateMonth: 0.0085, marginRatio: 0.45, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'NSE · BSE (Mumbai)',
        benchmarkName: 'Nifty 50',
        riskFreeName: 'MIBOR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'SEBI Investment Advisers Regs',
        exchangeFeePct: 0.001,
        exchangeFeeLabel: 'India STT + SEBI (0.10%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0.125,
        hasJcp: false,
        localStocks: [
          { ticker: 'RELIANCE.NS', name: 'Reliance Industries Ltd.', market: 'NSE', currency: 'INR', price: 1295.00, dy: 0.004 },
          { ticker: 'HDFCBANK.NS', name: 'HDFC Bank Ltd.', market: 'NSE', currency: 'INR', price: 1760.00, dy: 0.011 },
          { ticker: 'TCS.NS', name: 'Tata Consultancy Services', market: 'NSE', currency: 'INR', price: 4120.00, dy: 0.014 },
          { ticker: 'NIFTYBEES.NS', name: 'Nippon Nifty 50 BeES ETF', market: 'NSE', currency: 'INR', price: 274.50, dy: 0.012 }
        ]
      }
    },

    SG: {
      centralBank: 'Monetary Authority of Singapore (MAS)',
      securitiesRegulator: 'MAS (SFA / FAA)',
      fiu: 'STRO (Suspicious Transaction Reporting Office)',
      privacyLaw: { name: 'PDPA (Personal Data Protection Act)', code: 'PDPA SG', consentModel: 'opt-in' },
      taxReporting: 'IRAS OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 20000, authority: 'MAS / STRO (Notice 626)', standard: 'MAS Notice 626 · CDSA', scaProtocol: 'MAS TRM Guidelines (Singpass / 2FA)', scaMandatory: true },
      taxId: { label: 'UEN / NRIC / FIN (IRAS)', placeholder: '201812345A (UEN) / S1234567A', regex: '^([0-9]{8,9}[A-Z]|[TS]\\d{2}[A-Z]{2}\\d{4}[A-Z]|[STFGM]\\d{7}[A-Z])$', example: '201948102K' },
      paymentRails: {
        instant: { name: 'PayNow Corporate / FAST', badge: 'T+0 · 24/7 MAS', feePct: 0.0012, fixedUSD: 0, settlement: 'T+0 (FAST ISO 20022)', railCode: 'SG-PAYNOW' },
        bankClearing: { name: 'MEPS+ / GIRO Clearing', badge: 'T+0 · MAS', feePct: 0, fixedUSD: 0.40, settlement: 'T+0 (MEPS+)', railCode: 'SG-MEPS' },
        card: { name: 'Corporate Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.021, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Bank Code · Account · PayNow UEN', f1Label: 'PayNow UEN / Bank', f1Val: 'UEN 201948102K · Marina Bay', f2Label: 'FAST / SWIFT BIC', f2Val: 'VLMTSGSGXXX · Acct 003-948102-1' }
      },
      taxes: { txTaxName: 'GST Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'EIR (Effective Interest Rate · MAS)',
        legalFramework: 'MAS TDSR (55%) · Moneylenders Act',
        maxDtiRatio: 0.55,
        usuryCapAnnualPct: 0.24,
        facilities: [
          { key: 'lombard', name: 'Private Banking Lombard (SGD/USD)', short: 'Lombard SG', channel: 'CDP Custody LTV', rateMonth: 0.0038, marginRatio: 0.70, maxTerm: 60 },
          { key: 'tdsr', name: 'MAS TDSR Compliant Facility', short: 'TDSR Credit', channel: 'CBS · Singpass MyInfo', rateMonth: 0.0052, marginRatio: 0.55, maxTerm: 60 },
          { key: 'corporate', name: 'ASEAN Trade & Treasury Line', short: 'Treasury SG', channel: 'MEPS+ / FAST', rateMonth: 0.0044, marginRatio: 0.50, maxTerm: 48 },
          { key: 'refi', name: 'SORA Refinancing Facility', short: 'SORA Refi', channel: 'SGFinDex Open Finance', rateMonth: 0.0041, marginRatio: 0.55, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Singapore Exchange (SGX)',
        benchmarkName: 'STI (Straits Times)',
        riskFreeName: 'SORA',
        settlementCycle: 'T+2',
        suitabilityNorm: 'MAS FAA · Balanced Scorecard',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'SGX Clearing & Trading (0.04%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'D05.SI', name: 'DBS Group Holdings', market: 'SGX', currency: 'SGD', price: 42.80, dy: 0.052 },
          { ticker: 'O39.SI', name: 'OCBC Bank', market: 'SGX', currency: 'SGD', price: 16.45, dy: 0.054 },
          { ticker: 'Z74.SI', name: 'Singtel', market: 'SGX', currency: 'SGD', price: 3.18, dy: 0.048 },
          { ticker: 'ES3.SI', name: 'SPDR Straits Times Index ETF', market: 'SGX', currency: 'SGD', price: 3.79, dy: 0.046 }
        ]
      }
    },

    HK: {
      centralBank: 'Hong Kong Monetary Authority (HKMA)',
      securitiesRegulator: 'SFC (Securities & Futures Commission)',
      fiu: 'JFIU (Joint Financial Intelligence Unit)',
      privacyLaw: { name: 'PDPO (Personal Data Privacy Ordinance)', code: 'PDPO HK', consentModel: 'opt-in' },
      taxReporting: 'IRD OECD CRS · FATCA Model 2',
      aml: { thresholdLocal: 120000, authority: 'HKMA / SFC / JFIU', standard: 'AMLO (Cap. 615)', scaProtocol: 'HKMA e-Banking 2FA', scaMandatory: true },
      taxId: { label: 'BRN / HKID (IRD)', placeholder: '8-digit BRN / A123456(7)', regex: '^(\\d{8}|[A-Z]{1,2}\\d{6}\\(?[0-9A]\\)?)$', example: '68410294' },
      paymentRails: {
        instant: { name: 'FPS (Faster Payment System)', badge: 'T+0 · 24/7 HKMA', feePct: 0.0012, fixedUSD: 0, settlement: 'T+0 (HKMA FPS)', railCode: 'HK-FPS' },
        bankClearing: { name: 'CHATS (HKD / USD / CNH)', badge: 'T+0 · HKICL', feePct: 0, fixedUSD: 0.50, settlement: 'T+0 (CHATS)', railCode: 'HK-CHATS' },
        card: { name: 'Corporate Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.021, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'FPS ID · Clearing Code · Account', f1Label: 'FPS ID / Clearing', f1Val: 'FPS 108410299 · Central HK', f2Label: 'CHATS / SWIFT', f2Val: 'VLMTHKHHXXX · Acct 808-410299-888' }
      },
      taxes: { txTaxName: 'No VAT/GST (Territorial Tax 0%)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (HKMA Code of Banking Practice)',
        legalFramework: 'HKMA · Money Lenders Ordinance (48% Cap)',
        maxDtiRatio: 0.50,
        usuryCapAnnualPct: 0.48,
        facilities: [
          { key: 'lombard', name: 'Private Wealth Lombard (HKD/USD)', short: 'Lombard HK', channel: 'CCASS Custody LTV', rateMonth: 0.0044, marginRatio: 0.65, maxTerm: 60 },
          { key: 'executive', name: 'HIBOR+ Executive Facility', short: 'HIBOR Line', channel: 'HKMA Open API', rateMonth: 0.0054, marginRatio: 0.50, maxTerm: 60 },
          { key: 'corporate', name: 'Greater Bay Area Trade Credit', short: 'GBA Credit', channel: 'CHATS / CIPS', rateMonth: 0.0048, marginRatio: 0.50, maxTerm: 48 },
          { key: 'refi', name: 'Refinancing & Consolidation', short: 'Refi HK', channel: 'FPS Clearing', rateMonth: 0.0049, marginRatio: 0.50, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Hong Kong Exchanges (HKEX)',
        benchmarkName: 'Hang Seng (HSI)',
        riskFreeName: 'HIBOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SFC Code of Conduct',
        exchangeFeePct: 0.001,
        exchangeFeeLabel: 'HK Stamp Duty (0.10%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: '0700.HK', name: 'Tencent Holdings Ltd.', market: 'HKEX', currency: 'HKD', price: 418.00, dy: 0.009 },
          { ticker: '1299.HK', name: 'AIA Group Ltd.', market: 'HKEX', currency: 'HKD', price: 58.20, dy: 0.029 },
          { ticker: '0388.HK', name: 'HKEX (Hong Kong Exchanges)', market: 'HKEX', currency: 'HKD', price: 306.00, dy: 0.028 },
          { ticker: '2800.HK', name: 'Tracker Fund of Hong Kong (HSI)', market: 'HKEX', currency: 'HKD', price: 20.60, dy: 0.036 }
        ]
      }
    },

    SA: {
      centralBank: 'Saudi Central Bank (SAMA / ساما)',
      securitiesRegulator: 'CMA (Capital Market Authority)',
      fiu: 'SAFIU (Saudi Arabia FIU)',
      privacyLaw: { name: 'PDPL (Saudi Personal Data Protection Law)', code: 'Saudi PDPL', consentModel: 'opt-in' },
      taxReporting: 'ZATCA · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 60000, authority: 'SAMA / SAFIU', standard: 'Saudi AML Law (M/20) · FATF', scaProtocol: 'SAMA Nafath / Absher 2FA', scaMandatory: true },
      taxId: { label: 'ZATCA VAT / CR / Iqama / National ID', placeholder: '10-digit ID/CR / 15-digit ZATCA VAT', regex: '^(\\d{10}|3\\d{14})$', example: '310482910400003' },
      paymentRails: {
        instant: { name: 'Sarie Instant Payments', badge: 'T+0 · 24/7 SAMA', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (SAMA Sarie)', railCode: 'SA-SARIE' },
        bankClearing: { name: 'SADAD / SAMA Wire', badge: 'T+0 · SAMA', feePct: 0, fixedUSD: 0.50, settlement: 'T+0 (SADAD)', railCode: 'SA-SADAD' },
        card: { name: 'mada / Corporate Card', badge: 'SAMA 3DS2 · PCI 4.0', feePct: 0.0175, fixedUSD: 0, settlement: 'T+1', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Saudi IBAN · Sarie Alias · BIC', f1Label: 'Saudi IBAN (Riyadh)', f1Val: 'SA03 8000 0000 6080 1016 7519', f2Label: 'BIC / SWIFT', f2Val: 'VLMTSARIXXX · KAFD Riyadh' }
      },
      taxes: { txTaxName: 'ZATCA VAT (15% on Fee · Margin Exempt)', domesticTxTaxPct: 0.0005, crossBorderTaxPct: 0.001, creditTaxName: 'Sharia Zero-Riba Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR / Murabaha Profit Rate (SAMA)',
        legalFramework: 'SAMA Responsible Lending · AAOIFI Sharia',
        maxDtiRatio: 0.333,
        usuryCapAnnualPct: 0.20,
        shariaDefault: true,
        facilities: [
          { key: 'murabaha', name: 'Tawarruq / Murabaha Financing (Sharia Zero-Riba)', short: 'Murabaha SA', channel: 'SAMA Sharia Board', rateMonth: 0.0038, marginRatio: 0.333, maxTerm: 60, sharia: true },
          { key: 'ijara', name: 'Ijara Asset-Backed Lease (Sharia)', short: 'Ijara SA', channel: 'SIMAH · SAMA', rateMonth: 0.0034, marginRatio: 0.333, maxTerm: 60, sharia: true },
          { key: 'lombard', name: 'Sharia-Compliant Sukuk/Equity Collateral', short: 'Sukuk LTV', channel: 'Edaa Custody', rateMonth: 0.0032, marginRatio: 0.60, maxTerm: 48, sharia: true },
          { key: 'refi', name: 'SAMA Buyout / Early Settlement', short: 'Buyout SA', channel: 'Sarie / SIMAH', rateMonth: 0.0035, marginRatio: 0.333, maxTerm: 60, sharia: true }
        ]
      },
      equities: {
        exchange: 'Saudi Exchange (Tadawul)',
        benchmarkName: 'TASI',
        riskFreeName: 'SAIBOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CMA Authorized Persons Regs · Sharia Screen',
        exchangeFeePct: 0.00155,
        exchangeFeeLabel: 'Tadawul & CMA Fee (0.155%)',
        dividendWhtPct: 0.05,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: '2222.SR', name: 'Saudi Aramco', market: 'Tadawul', currency: 'SAR', price: 28.40, dy: 0.066 },
          { ticker: '1120.SR', name: 'Al Rajhi Bank (Sharia)', market: 'Tadawul', currency: 'SAR', price: 93.20, dy: 0.027 },
          { ticker: '7010.SR', name: 'stc (Saudi Telecom)', market: 'Tadawul', currency: 'SAR', price: 42.10, dy: 0.039 },
          { ticker: '1180.SR', name: 'Saudi National Bank (SNB)', market: 'Tadawul', currency: 'SAR', price: 34.80, dy: 0.051 }
        ]
      }
    },

    AE: {
      centralBank: 'Central Bank of the UAE (CBUAE)',
      securitiesRegulator: 'SCA · DFSA (DIFC) · FSRA (ADGM)',
      fiu: 'UAE FIU (goAML)',
      privacyLaw: { name: 'UAE PDPL (Federal Decree-Law 45/2021) · DIFC/ADGM', code: 'UAE PDPL', consentModel: 'opt-in' },
      taxReporting: 'FTA · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 55000, authority: 'CBUAE / UAE FIU (goAML)', standard: 'Federal Decree-Law 20/2018 · FATF', scaProtocol: 'UAE Pass / CBUAE Strong 2FA', scaMandatory: true },
      taxId: { label: 'TRN / Emirates ID (FTA)', placeholder: '15-digit TRN / 784-YYYY-NNNNNNN-N', regex: '^(\\d{15}|784-?\\d{4}-?\\d{7}-?\\d)$', example: '100482910400003' },
      paymentRails: {
        instant: { name: 'Aani Instant Payments (IPP)', badge: 'T+0 · 24/7 CBUAE', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (Al Etihad Aani)', railCode: 'AE-AANI' },
        bankClearing: { name: 'UAEFTS / Direct Debit (UAEDDS)', badge: 'T+0 · CBUAE', feePct: 0, fixedUSD: 0.50, settlement: 'T+0 (UAEFTS)', railCode: 'AE-FTS' },
        card: { name: 'Jaywan / Corporate Card', badge: '3DS2 · PCI-DSS v4.0', feePct: 0.02, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'UAE IBAN · BIC (DIFC / ADGM)', f1Label: 'UAE IBAN (Dubai DIFC)', f1Val: 'AE07 0331 2345 6789 0123 456', f2Label: 'BIC / SWIFT', f2Val: 'VLMTAEADXXX · Gate Village DIFC' }
      },
      taxes: { txTaxName: 'FTA VAT (5% on Fee · Margin Exempt)', domesticTxTaxPct: 0.0003, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Profit Rate / APR (CBUAE DBR 50%)',
        legalFramework: 'CBUAE Consumer Protection · Higher Sharia Authority',
        maxDtiRatio: 0.50,
        usuryCapAnnualPct: 0.24,
        shariaDefault: true,
        facilities: [
          { key: 'murabaha', name: 'DIFC Murabaha Private Financing (Sharia)', short: 'Murabaha AE', channel: 'CBUAE Sharia Standard', rateMonth: 0.0040, marginRatio: 0.50, maxTerm: 48, sharia: true },
          { key: 'lombard', name: 'ADGM / DIFC Multi-Currency Lombard', short: 'Lombard AE', channel: 'DIFC Private Custody', rateMonth: 0.0042, marginRatio: 0.65, maxTerm: 60 },
          { key: 'salary', name: 'Salary-Transfer Facility (DBR 50%)', short: 'Salary AE', channel: 'AECB · UAEFTS', rateMonth: 0.0046, marginRatio: 0.50, maxTerm: 48 },
          { key: 'refi', name: 'Liability Buyout (1% Cap CBUAE)', short: 'Buyout AE', channel: 'Aani / UAEFTS', rateMonth: 0.0039, marginRatio: 0.50, maxTerm: 48 }
        ]
      },
      equities: {
        exchange: 'ADX (Abu Dhabi) · DFM (Dubai)',
        benchmarkName: 'FTSE ADX General',
        riskFreeName: 'EIBOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'DFSA / FSRA / SCA COB Rules',
        exchangeFeePct: 0.00125,
        exchangeFeeLabel: 'ADX / DFM Market Fee (0.125%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'FAB.AE', name: 'First Abu Dhabi Bank', market: 'ADX', currency: 'AED', price: 13.60, dy: 0.052 },
          { ticker: 'EMAAR.DU', name: 'Emaar Properties PJSC', market: 'DFM', currency: 'AED', price: 9.85, dy: 0.051 },
          { ticker: 'ETISALAT.AE', name: 'e& (Emirates Telecom)', market: 'ADX', currency: 'AED', price: 17.90, dy: 0.045 },
          { ticker: 'IHC.AE', name: 'International Holding Co.', market: 'ADX', currency: 'AED', price: 404.00, dy: 0.0 }
        ]
      }
    },

    MX: {
      centralBank: 'Banco de México (Banxico)',
      securitiesRegulator: 'CNBV · CONDUSEF',
      fiu: 'UIF México (SHCP)',
      privacyLaw: { name: 'LFPDPPP (Protección de Datos Personales)', code: 'LFPDPPP', consentModel: 'opt-in' },
      taxReporting: 'SAT · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 170000, authority: 'UIF / CNBV', standard: 'LFPIORPI · Ley de Instituciones de Crédito', scaProtocol: 'CNBV 2FA · SPEI CEP', scaMandatory: true },
      taxId: { label: 'RFC / CURP (SAT)', placeholder: 'XAXX010101000 (RFC)', regex: '^([A-ZÑ&]{3,4}\\d{6}[A-Z0-9]{3}|[A-Z]{4}\\d{6}[HM][A-Z]{5}[0-9A-Z]\\d)$', example: 'VPP2004189A1' },
      paymentRails: {
        instant: { name: 'SPEI / CoDi / DiMo', badge: 'T+0 · 24/7 Banxico', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (Banxico SPEI)', railCode: 'MX-SPEI' },
        bankClearing: { name: 'Domiciliación / TEF', badge: 'T+1 · Cecoban', feePct: 0, fixedUSD: 0.45, settlement: 'T+1 (Cecoban)', railCode: 'MX-TEF' },
        card: { name: 'Tarjeta Corporate (MSI)', badge: 'Hasta 12 MSI · PCI 4.0', feePct: 0.025, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'CLABE (18 dígitos) · Banxico', f1Label: 'CLABE Interbancaria', f1Val: '0121 8000 1841 0294 82', f2Label: 'Institución / SWIFT', f2Val: 'VLMTMXMMXXX · Polanco, CDMX' }
      },
      taxes: { txTaxName: 'IVA (16% sobre comisiones)', domesticTxTaxPct: 0.0005, crossBorderTaxPct: 0.0015, creditTaxName: 'IVA s/ intereses reales (exento nómina)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'CAT Anual (Banxico)',
        legalFramework: 'Banxico Circular CAT · CONDUSEF',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.42,
        facilities: [
          { key: 'nomina', name: 'Crédito de Nómina (Descuento Directo)', short: 'Nómina MX', channel: 'SPEI · Buró de Crédito', rateMonth: 0.0145, marginRatio: 0.35, maxTerm: 60 },
          { key: 'lombard', name: 'Crédito Bursátil / Lombard', short: 'Lombard MX', channel: 'Indeval Custody', rateMonth: 0.0098, marginRatio: 0.60, maxTerm: 48 },
          { key: 'corporate', name: 'Línea Corporativa TIIE+', short: 'TIIE+ MX', channel: 'SPEI / Banxico', rateMonth: 0.0112, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Subrogación / Portabilidad Nómina', short: 'Portabilidad MX', channel: 'CONDUSEF / Banxico', rateMonth: 0.0128, marginRatio: 0.35, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'BMV · BIVA (México)',
        benchmarkName: 'S&P/BMV IPC',
        riskFreeName: 'TIIE 28d',
        settlementCycle: 'T+1',
        suitabilityNorm: 'CNBV Ley del Mercado de Valores',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'BMV / Indeval Fee (0.04%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0.10,
        hasJcp: false,
        localStocks: [
          { ticker: 'WALMEX.MX', name: 'Walmart de México', market: 'BMV', currency: 'MXN', price: 58.40, dy: 0.032 },
          { ticker: 'GFNORTEO.MX', name: 'Grupo Financiero Banorte', market: 'BMV', currency: 'MXN', price: 141.50, dy: 0.068 },
          { ticker: 'AMXB.MX', name: 'América Móvil S.A.B.', market: 'BMV', currency: 'MXN', price: 15.80, dy: 0.031 },
          { ticker: 'NAFTRAC.MX', name: 'iShares NAFTRAC IPC ETF', market: 'BMV', currency: 'MXN', price: 52.30, dy: 0.029 }
        ]
      }
    },

    CA: {
      centralBank: 'Bank of Canada (BoC)',
      securitiesRegulator: 'CSA · CIRO · OSFI',
      fiu: 'FINTRAC',
      privacyLaw: { name: 'PIPEDA · Québec Law 25', code: 'PIPEDA', consentModel: 'opt-in' },
      taxReporting: 'CRA OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000, authority: 'FINTRAC (PCMLTFA)', standard: 'PCMLTFA · FATF', scaProtocol: 'OSFI MFA · Interac Auth', scaMandatory: true },
      taxId: { label: 'BN / SIN (CRA)', placeholder: '123456789RC0001 (BN) / 123-456-789', regex: '^(\\d{9}([A-Z]{2}\\d{4})?|\\d{3}-?\\d{3}-?\\d{3})$', example: '841029415RC0001' },
      paymentRails: {
        instant: { name: 'Interac e-Transfer / RTR', badge: 'T+0 · Payments Canada', feePct: 0.0015, fixedUSD: 0.35, settlement: 'T+0 (Interac)', railCode: 'CA-INTERAC' },
        bankClearing: { name: 'EFT / Lynx Wire / PAD', badge: 'T+1 · Payments Canada', feePct: 0, fixedUSD: 0.80, settlement: 'T+1 (Lynx)', railCode: 'CA-EFT' },
        card: { name: 'Corporate Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.022, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: false },
        bankAccountFormat: { label: 'Transit · Institution · Account', f1Label: 'Institution / Transit', f1Val: 'Inst 003 · Transit 08412 (Toronto)', f2Label: 'Account / SWIFT', f2Val: 'Acct 1084192 · VLMTCATTXXX' }
      },
      taxes: { txTaxName: 'GST/HST Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (FCAC Cost of Borrowing)',
        legalFramework: 'Criminal Code 35% APR Cap · OSFI B-20',
        maxDtiRatio: 0.44,
        usuryCapAnnualPct: 0.35,
        facilities: [
          { key: 'lombard', name: 'Private Wealth Lombard (CAD/USD)', short: 'Lombard CA', channel: 'CDS Custody LTV', rateMonth: 0.0046, marginRatio: 0.65, maxTerm: 60 },
          { key: 'heloc', name: 'OSFI B-20 Regulated Credit Line', short: 'OSFI Line', channel: 'Equifax CA · EFT', rateMonth: 0.0058, marginRatio: 0.44, maxTerm: 60 },
          { key: 'payroll', name: 'Executive Payroll Facility', short: 'Payroll CA', channel: 'PAD Direct Debit', rateMonth: 0.0065, marginRatio: 0.38, maxTerm: 48 },
          { key: 'refi', name: 'Refinancing & Consolidation', short: 'Refi CA', channel: 'Open Banking CA', rateMonth: 0.0052, marginRatio: 0.44, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Toronto Stock Exchange (TSX)',
        benchmarkName: 'S&P/TSX Composite',
        riskFreeName: 'CORRA',
        settlementCycle: 'T+1',
        suitabilityNorm: 'CIRO CFR (Client Focused Reforms)',
        exchangeFeePct: 0.0002,
        exchangeFeeLabel: 'TSX / CDS Clearing (0.02%)',
        dividendWhtPct: 0.15,
        capitalGainsTaxPct: 0.25,
        hasJcp: false,
        localStocks: [
          { ticker: 'RY.TO', name: 'Royal Bank of Canada', market: 'TSX', currency: 'CAD', price: 174.50, dy: 0.033 },
          { ticker: 'SHOP.TO', name: 'Shopify Inc.', market: 'TSX', currency: 'CAD', price: 148.20, dy: 0.0 },
          { ticker: 'ENB.TO', name: 'Enbridge Inc.', market: 'TSX', currency: 'CAD', price: 59.80, dy: 0.062 },
          { ticker: 'XIU.TO', name: 'iShares S&P/TSX 60 ETF', market: 'TSX', currency: 'CAD', price: 37.90, dy: 0.031 }
        ]
      }
    },

    AU: {
      centralBank: 'Reserve Bank of Australia (RBA)',
      securitiesRegulator: 'ASIC · APRA',
      fiu: 'AUSTRAC',
      privacyLaw: { name: 'Australian Privacy Act 1988 (APPs)', code: 'Privacy Act AU', consentModel: 'opt-in' },
      taxReporting: 'ATO OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000, authority: 'AUSTRAC (AML/CTF Act)', standard: 'AML/CTF Act 2006 · FATF', scaProtocol: 'APRA CPS 234 · CDR MFA', scaMandatory: true },
      taxId: { label: 'ABN / ACN / TFN (ATO)', placeholder: '11-digit ABN / 9-digit TFN', regex: '^(\\d{9}|\\d{11})$', example: '51824753556' },
      paymentRails: {
        instant: { name: 'NPP / PayID / Osko', badge: 'T+0 · 24/7 RBA', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (NPP ISO 20022)', railCode: 'AU-NPP' },
        bankClearing: { name: 'BPAY / BECS Direct Entry', badge: 'T+1 · AusPayNet', feePct: 0, fixedUSD: 0.45, settlement: 'T+1 (BECS)', railCode: 'AU-BPAY' },
        card: { name: 'Corporate Card (eftpos/Visa/MC)', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'BSB (6 dígitos) · Account · PayID', f1Label: 'BSB / Account (Sydney)', f1Val: 'BSB 062-000 · Acct 1084 1029', f2Label: 'PayID / SWIFT', f2Val: 'treasury@valmont.com.au · VLMTAU2SXXX' }
      },
      taxes: { txTaxName: 'GST Input-Taxed (Financial Exempt)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Comparison Rate (NCCP Act)',
        legalFramework: 'ASIC NCCP Act · Responsible Lending',
        maxDtiRatio: 0.42,
        usuryCapAnnualPct: 0.48,
        facilities: [
          { key: 'lombard', name: 'Margin / Lombard Lending (ASIC)', short: 'Lombard AU', channel: 'CHESS Custody LTV', rateMonth: 0.0052, marginRatio: 0.65, maxTerm: 60 },
          { key: 'nccp', name: 'NCCP Executive Credit Facility', short: 'NCCP Credit', channel: 'CDR Open Banking', rateMonth: 0.0068, marginRatio: 0.42, maxTerm: 60 },
          { key: 'corporate', name: 'Corporate Cash Flow Facility', short: 'Corporate AU', channel: 'NPP / RITS', rateMonth: 0.0058, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Refinancing (CDR Switching)', short: 'CDR Refi', channel: 'Consumer Data Right', rateMonth: 0.0055, marginRatio: 0.42, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Australian Securities Exchange (ASX)',
        benchmarkName: 'S&P/ASX 200',
        riskFreeName: 'AONIA',
        settlementCycle: 'T+2',
        suitabilityNorm: 'ASIC RG 175 · Best Interests Duty',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'ASX / CHESS Clearing (0.03%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0.225,
        hasJcp: false,
        localStocks: [
          { ticker: 'CBA.AX', name: 'Commonwealth Bank of Australia', market: 'ASX', currency: 'AUD', price: 152.40, dy: 0.031 },
          { ticker: 'BHP.AX', name: 'BHP Group Ltd.', market: 'ASX', currency: 'AUD', price: 41.20, dy: 0.054 },
          { ticker: 'CSL.AX', name: 'CSL Limited', market: 'ASX', currency: 'AUD', price: 288.00, dy: 0.014 },
          { ticker: 'STW.AX', name: 'SPDR S&P/ASX 200 ETF', market: 'ASX', currency: 'AUD', price: 74.60, dy: 0.041 }
        ]
      }
    },

    ES: {
      centralBank: 'ECB · Banco de España',
      securitiesRegulator: 'CNMV · ESMA',
      fiu: 'SEPBLAC',
      privacyLaw: { name: 'GDPR (UE 2016/679) · LOPDGDD (AEPD)', code: 'GDPR / LOPDGDD', consentModel: 'opt-in' },
      taxReporting: 'AEAT · EU DAC8 · OECD CRS · FATCA',
      aml: { thresholdLocal: 10000, authority: 'SEPBLAC / Banco de España', standard: 'Ley 10/2010 PBC/FT · EU AMLD6', scaProtocol: 'EU PSD2 SCA', scaMandatory: true },
      taxId: { label: 'NIF / CIF / NIE (AEAT)', placeholder: 'B12345678 / 12345678A', regex: '^([A-Z]\\d{7}[A-Z0-9]|\\d{8}[A-Z]|[XYZ]\\d{7}[A-Z]|ES[A-Z0-9]{9})$', example: 'B84102945' },
      paymentRails: {
        instant: { name: 'SEPA Instant / Bizum Pro', badge: 'T+0 · 10s ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (<10s Iberpay)', railCode: 'SEPA-INST' },
        bankClearing: { name: 'SEPA SCT / Adeudo SDD', badge: 'T+1 · Iberpay', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (SEPA)', railCode: 'SEPA-SCT' },
        card: { name: 'Tarjeta Corporate (PSD2 SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'IBAN Español · BIC', f1Label: 'IBAN (Madrid)', f1Val: 'ES91 2100 0418 4502 0005 1332', f2Label: 'BIC / SWIFT', f2Val: 'VLMTESMMXXX · Paseo de la Castellana' }
      },
      taxes: { txTaxName: 'Exento IVA (Servicios Financieros)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exento (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TAE (Banco de España / CCD2)',
        legalFramework: 'Ley 16/2011 · Ley Azcárate (Usura) · CCD2',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.22,
        facilities: [
          { key: 'lombard', name: 'Crédito Lombard Privado', short: 'Lombard ES', channel: 'Iberclear Custody', rateMonth: 0.0041, marginRatio: 0.60, maxTerm: 60 },
          { key: 'ccd2', name: 'Préstamo Personal (TAE / CCD2)', short: 'EU CCD2', channel: 'CIRBE · SEPA', rateMonth: 0.0058, marginRatio: 0.35, maxTerm: 72 },
          { key: 'nomina', name: 'Anticipo / Crédito Nómina', short: 'Nómina ES', channel: 'SEPA Direct', rateMonth: 0.0052, marginRatio: 0.35, maxTerm: 60 },
          { key: 'refi', name: 'Subrogación / Portabilidad', short: 'Subrogación', channel: 'PSD2 Open Banking', rateMonth: 0.0046, marginRatio: 0.35, maxTerm: 84 }
        ]
      },
      equities: {
        exchange: 'BME (Bolsa de Madrid)',
        benchmarkName: 'IBEX 35',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CNMV · EU MiFID II',
        exchangeFeePct: 0.002,
        exchangeFeeLabel: 'Impuesto Transacciones Fin. (0,20%)',
        dividendWhtPct: 0.19,
        capitalGainsTaxPct: 0.23,
        hasJcp: false,
        localStocks: [
          { ticker: 'SAN.MC', name: 'Banco Santander S.A.', market: 'BME', currency: 'EUR', price: 4.65, dy: 0.044 },
          { ticker: 'ITX.MC', name: 'Inditex S.A.', market: 'BME', currency: 'EUR', price: 51.80, dy: 0.030 },
          { ticker: 'IBE.MC', name: 'Iberdrola S.A.', market: 'BME', currency: 'EUR', price: 13.45, dy: 0.045 },
          { ticker: 'BBVA.MC', name: 'BBVA S.A.', market: 'BME', currency: 'EUR', price: 9.72, dy: 0.068 }
        ]
      }
    },

    PT: {
      centralBank: 'ECB · Banco de Portugal',
      securitiesRegulator: 'CMVM · ESMA',
      fiu: 'UIF (Polícia Judiciária)',
      privacyLaw: { name: 'RGPD (UE 2016/679) · Lei 58/2019 (CNPD)', code: 'RGPD / CNPD', consentModel: 'opt-in' },
      taxReporting: 'AT · EU DAC8 · OECD CRS · FATCA',
      aml: { thresholdLocal: 10000, authority: 'UIF / Banco de Portugal', standard: 'Lei nº 83/2017 · EU AMLD6', scaProtocol: 'EU PSD2 SCA · MB WAY', scaMandatory: true },
      taxId: { label: 'NIF / NIPC (Autoridade Tributária)', placeholder: '123456789 (9 dígitos)', regex: '^(PT)?\\d{9}$', example: '509841029' },
      paymentRails: {
        instant: { name: 'SEPA Instant / MB WAY', badge: 'T+0 · SIBS / ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (SIBS / TIPS)', railCode: 'PT-SEPA-INST' },
        bankClearing: { name: 'Referência Multibanco / SEPA', badge: 'T+1 · SIBS', feePct: 0, fixedUSD: 0.45, settlement: 'T+1 (Multibanco)', railCode: 'PT-MB' },
        card: { name: 'Cartão Corporate (PSD2 SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'IBAN Português · Entidade MB', f1Label: 'IBAN (Lisboa)', f1Val: 'PT50 0002 0123 1234 5678 9015 4', f2Label: 'BIC / Entidade MB', f2Val: 'VLMTPTPLXXX · Ent. 21841' }
      },
      taxes: { txTaxName: 'Imposto do Selo (4% s/ comissões)', domesticTxTaxPct: 0.0004, crossBorderTaxPct: 0.0004, creditTaxName: 'Imposto do Selo Crédito (1,76%)', creditFixedPct: 0.0176, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TAEG (Limites BdP / CCD2)',
        legalFramework: 'Banco de Portugal · DL 133/2009 · EU CCD2',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.19,
        facilities: [
          { key: 'lombard', name: 'Crédito Lombard Privado', short: 'Lombard PT', channel: 'Interbolsa Custody', rateMonth: 0.0041, marginRatio: 0.60, maxTerm: 60 },
          { key: 'ccd2', name: 'Crédito Pessoal (TAEG Máx. BdP)', short: 'Crédito PT', channel: 'CRC BdP · SEPA', rateMonth: 0.0062, marginRatio: 0.35, maxTerm: 72 },
          { key: 'habitacao', name: 'Financiamento Patrimonial (DSTI)', short: 'Patrimonial PT', channel: 'Banco de Portugal', rateMonth: 0.0036, marginRatio: 0.35, maxTerm: 84 },
          { key: 'refi', name: 'Transferência / Consolidação', short: 'Portabilidade PT', channel: 'PSD2 Open Banking', rateMonth: 0.0049, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Euronext Lisbon',
        benchmarkName: 'PSI 20',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CMVM · EU MiFID II',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'Euronext / Interbolsa (0,05%)',
        dividendWhtPct: 0.28,
        capitalGainsTaxPct: 0.28,
        hasJcp: false,
        localStocks: [
          { ticker: 'EDP.LS', name: 'EDP — Energias de Portugal', market: 'Euronext LS', currency: 'EUR', price: 3.68, dy: 0.053 },
          { ticker: 'GALP.LS', name: 'Galp Energia SGPS', market: 'Euronext LS', currency: 'EUR', price: 16.40, dy: 0.034 },
          { ticker: 'JMT.LS', name: 'Jerónimo Martins SGPS', market: 'Euronext LS', currency: 'EUR', price: 18.90, dy: 0.035 },
          { ticker: 'BCP.LS', name: 'Banco Comercial Português', market: 'Euronext LS', currency: 'EUR', price: 0.46, dy: 0.038 }
        ]
      }
    },

    KY: {
      centralBank: 'Cayman Islands Monetary Authority (CIMA)',
      securitiesRegulator: 'CIMA (Securities & Mutual Funds)',
      fiu: 'FRA (Financial Reporting Authority)',
      privacyLaw: { name: 'Cayman Data Protection Act (DPA 2021)', code: 'Cayman DPA', consentModel: 'opt-in' },
      taxReporting: 'DITC OECD CRS · US FATCA Model 1 · Economic Substance',
      aml: { thresholdLocal: 10000, authority: 'CIMA / FRA', standard: 'Proceeds of Crime Act · AMLR 2023', scaProtocol: 'CIMA Cybersecurity Rule 2FA', scaMandatory: true },
      taxId: { label: 'CIMA Entity ID / GIIN / Entity No.', placeholder: 'CR-123456 / FATCA GIIN', regex: '^[A-Z0-9.-]{6,22}$', example: 'CR-384102' },
      paymentRails: {
        instant: { name: 'Cayman Domestic Wire / USD Fedwire', badge: 'T+0 · KYD / USD', feePct: 0.002, fixedUSD: 2.0, settlement: 'T+0 (Correspondent)', railCode: 'KY-WIRE' },
        bankClearing: { name: 'Local ACH / Offshore Settlement', badge: 'T+1 · CIMA', feePct: 0.001, fixedUSD: 2.5, settlement: 'T+1 (KYD/USD)', railCode: 'KY-ACH' },
        card: { name: 'Private Offshore Card Link', badge: '3DS2 · PCI 4.0', feePct: 0.025, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'SWIFT BIC · Correspondent USD/KYD', f1Label: 'Beneficiary Bank (George Town)', f1Val: 'Valmont Private Cayman Ltd · Grand Cayman', f2Label: 'SWIFT BIC / Account', f2Val: 'VLMTKYKYXXX · Acct KY-00841029' }
      },
      taxes: { txTaxName: 'Tax-Neutral Jurisdiction (0% Direct Tax)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Stamp Duty (0.25% Collateral)', creditFixedPct: 0.0025, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (CIMA Private Banking)',
        legalFramework: 'CIMA Regulatory Framework · Offshore Trust Law',
        maxDtiRatio: 0.60,
        usuryCapAnnualPct: 0.25,
        facilities: [
          { key: 'lombard', name: 'Offshore Fund / NAV Lombard Facility', short: 'NAV Lombard', channel: 'CIMA Regulated Custody', rateMonth: 0.0052, marginRatio: 0.65, maxTerm: 60 },
          { key: 'trust', name: 'STAR Trust / Family Office Liquidity Line', short: 'Trust Credit', channel: 'Grand Cayman Fiduciary', rateMonth: 0.0049, marginRatio: 0.60, maxTerm: 60 },
          { key: 'corporate', name: 'SPC / Exempted Company Credit Line', short: 'SPC Line', channel: 'USD Correspondent', rateMonth: 0.0055, marginRatio: 0.55, maxTerm: 48 },
          { key: 'refi', name: 'Cross-Border Facility Refinancing', short: 'Refi Offshore', channel: 'ISO 20022 SWIFT', rateMonth: 0.0048, marginRatio: 0.60, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'CSX (Cayman Islands Stock Exchange) · NYSE',
        benchmarkName: 'S&P 500 (USD Benchmark)',
        riskFreeName: 'SOFR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'CIMA SIBL · Accredited Investor',
        exchangeFeePct: 0.0002,
        exchangeFeeLabel: 'CSX / Global Clearing (0.02%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.50, dy: 0.0132 },
          { ticker: 'SCHD', name: 'Schwab US Dividend Equity', market: 'NYSE', currency: 'USD', price: 84.10, dy: 0.0365 },
          { ticker: 'MSFT', name: 'Microsoft Corp.', market: 'NASDAQ', currency: 'USD', price: 446.20, dy: 0.0072 }
        ]
      }
    },

    ZA: {
      centralBank: 'South African Reserve Bank (SARB)',
      securitiesRegulator: 'FSCA · Prudential Authority',
      fiu: 'FIC (Financial Intelligence Centre)',
      privacyLaw: { name: 'POPIA (Protection of Personal Information Act)', code: 'POPIA', consentModel: 'opt-in' },
      taxReporting: 'SARS OECD CRS · FATCA Model 1 · ExCon',
      aml: { thresholdLocal: 49999, authority: 'FIC / SARB (FICA)', standard: 'FICA Act 38/2001 · FATF', scaProtocol: 'SARB 3DS2 · DebiCheck Auth', scaMandatory: true },
      taxId: { label: 'SARS Tax Ref / CIPC Reg / SA ID', placeholder: '10-digit Tax Ref / 13-digit SA ID', regex: '^(\\d{10}|\\d{13}|\\d{4}/\\d{6}/\\d{2})$', example: '2018/481029/07' },
      paymentRails: {
        instant: { name: 'PayShap / RTC Instant', badge: 'T+0 · BankservAfrica', feePct: 0.002, fixedUSD: 0, settlement: 'T+0 (PayShap)', railCode: 'ZA-PAYSHAP' },
        bankClearing: { name: 'EFT / DebiCheck', badge: 'T+1 · SARB SAMOS', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (SAMOS)', railCode: 'ZA-EFT' },
        card: { name: 'Corporate Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.024, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Branch Code · Account · SWIFT', f1Label: 'Universal Branch (Sandton)', f1Val: 'Branch 632005 · Acct 6284102941', f2Label: 'PayShap / SWIFT', f2Val: 'VLMTZAJJXXX · Johannesburg' }
      },
      taxes: { txTaxName: 'SARS VAT (15% on Fees)', domesticTxTaxPct: 0.0005, crossBorderTaxPct: 0.002, creditTaxName: 'Exempt (NCA Initiation Fee)', creditFixedPct: 0.002, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (NCR · National Credit Act)',
        legalFramework: 'National Credit Act (NCA) · Repo Cap',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.2825,
        facilities: [
          { key: 'lombard', name: 'Private Wealth Scrip Lending (Lombard)', short: 'Lombard ZA', channel: 'Strate Custody LTV', rateMonth: 0.0085, marginRatio: 0.60, maxTerm: 60 },
          { key: 'nca', name: 'NCA Regulated Credit Facility', short: 'NCA Credit', channel: 'DebiCheck · NCR', rateMonth: 0.0145, marginRatio: 0.40, maxTerm: 60 },
          { key: 'corporate', name: 'Prime-Linked Treasury Line', short: 'Prime Line', channel: 'SAMOS / EFT', rateMonth: 0.0098, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Consolidation & Rate Optimization', short: 'Refi ZA', channel: 'SARB Open Finance', rateMonth: 0.0115, marginRatio: 0.40, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Johannesburg Stock Exchange (JSE)',
        benchmarkName: 'FTSE/JSE Top 40',
        riskFreeName: 'ZARONIA',
        settlementCycle: 'T+3',
        suitabilityNorm: 'FSCA FAIS Act · TCF',
        exchangeFeePct: 0.0025,
        exchangeFeeLabel: 'SA Securities Transfer Tax STT (0.25%)',
        dividendWhtPct: 0.20,
        capitalGainsTaxPct: 0.18,
        hasJcp: false,
        localStocks: [
          { ticker: 'NPN.JO', name: 'Naspers Ltd.', market: 'JSE', currency: 'ZAR', price: 4120.00, dy: 0.003 },
          { ticker: 'FSR.JO', name: 'FirstRand Ltd.', market: 'JSE', currency: 'ZAR', price: 78.50, dy: 0.056 },
          { ticker: 'SBK.JO', name: 'Standard Bank Group', market: 'JSE', currency: 'ZAR', price: 238.40, dy: 0.062 },
          { ticker: 'STX40.JO', name: 'Satrix 40 ETF', market: 'JSE', currency: 'ZAR', price: 77.20, dy: 0.034 }
        ]
      }
    },

    AR: {
      centralBank: 'Banco Central de la República Argentina (BCRA)',
      securitiesRegulator: 'CNV (Comisión Nacional de Valores)',
      fiu: 'UIF Argentina',
      privacyLaw: { name: 'Ley 25.326 (Protección de Datos · AAIP)', code: 'Ley 25.326', consentModel: 'opt-in' },
      taxReporting: 'ARCA · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000000, authority: 'UIF / BCRA', standard: 'Ley 25.246 (mod. 27.739) · GAFILAT', scaProtocol: 'BCRA 2FA · Token Bancario', scaMandatory: true },
      taxId: { label: 'CUIT / CUIL (ARCA)', placeholder: '30-71234567-9', regex: '^\\d{2}-?\\d{8}-?\\d$', example: '30-71841029-4' },
      paymentRails: {
        instant: { name: 'Transferencias 3.0 / Alias CBU', badge: 'T+0 · 24/7 BCRA', feePct: 0.0025, fixedUSD: 0, settlement: 'T+0 (COELSA / Link)', railCode: 'AR-T3' },
        bankClearing: { name: 'DEBIN / ECHEQ Registrado', badge: 'T+1 · BCRA', feePct: 0.001, fixedUSD: 0.50, settlement: 'T+1 (COELSA)', railCode: 'AR-DEBIN' },
        card: { name: 'Tarjeta Corporate (Cuotas)', badge: 'Hasta 12x · PCI 4.0', feePct: 0.028, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'CBU (22 dígitos) · Alias · CUIT', f1Label: 'CBU (Buenos Aires)', f1Val: '01700992 20000008410294', f2Label: 'Alias / SWIFT', f2Val: 'VALMONT.PRIVATE.AR · VLMTARBAXXX' }
      },
      taxes: { txTaxName: 'Impuesto Débitos/Créditos (Ley 25.413 · 0,6%)', domesticTxTaxPct: 0.006, crossBorderTaxPct: 0.012, creditTaxName: 'IVA s/ intereses + Sellos', creditFixedPct: 0.01, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'CFTNA / TEA (BCRA)',
        legalFramework: 'BCRA Protección Usuarios Financieros',
        maxDtiRatio: 0.30,
        usuryCapAnnualPct: 0.85,
        facilities: [
          { key: 'caucion', name: 'Caución Bursátil / Lombard BYMA', short: 'Caución AR', channel: 'Caja de Valores LTV', rateMonth: 0.028, marginRatio: 0.55, maxTerm: 36 },
          { key: 'haberes', name: 'Préstamo con Retención de Haberes', short: 'Haberes AR', channel: 'CBU / BCRA', rateMonth: 0.036, marginRatio: 0.30, maxTerm: 48 },
          { key: 'corporate', name: 'Descuento ECHEQ / Capital Trabajo', short: 'ECHEQ AR', channel: 'MAV / COELSA', rateMonth: 0.031, marginRatio: 0.35, maxTerm: 36 },
          { key: 'refi', name: 'Refinanciación CFT Optimizado', short: 'Refi AR', channel: 'BCRA Open Finance', rateMonth: 0.033, marginRatio: 0.30, maxTerm: 48 }
        ]
      },
      equities: {
        exchange: 'BYMA (Bolsas y Mercados Argentinos)',
        benchmarkName: 'S&P Merval',
        riskFreeName: 'BADLAR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'CNV Normas (Test del Inversor)',
        exchangeFeePct: 0.0008,
        exchangeFeeLabel: 'Derechos de Mercado BYMA (0,08%)',
        dividendWhtPct: 0.07,
        capitalGainsTaxPct: 0.15,
        hasJcp: false,
        localStocks: [
          { ticker: 'GGAL.BA', name: 'Grupo Financiero Galicia', market: 'BYMA', currency: 'ARS', price: 6850, dy: 0.024 },
          { ticker: 'YPFD.BA', name: 'YPF S.A.', market: 'BYMA', currency: 'ARS', price: 42400, dy: 0.0 },
          { ticker: 'PAMP.BA', name: 'Pampa Energía S.A.', market: 'BYMA', currency: 'ARS', price: 3620, dy: 0.0 }
        ]
      }
    },

    CL: {
      centralBank: 'Banco Central de Chile (BCCh)',
      securitiesRegulator: 'CMF (Comisión para el Mercado Financiero)',
      fiu: 'UAF (Unidad de Análisis Financiero)',
      privacyLaw: { name: 'Ley 21.719 (Protección de Datos Personales)', code: 'Ley 21.719', consentModel: 'opt-in' },
      taxReporting: 'SII · OECD CRS · FATCA Model 2',
      aml: { thresholdLocal: 9500000, authority: 'UAF / CMF', standard: 'Ley 19.913 · GAFILAT', scaProtocol: 'CMF Autenticación Reforzada (Clave Dinámica)', scaMandatory: true },
      taxId: { label: 'RUT (SII Chile)', placeholder: '76.123.456-K', regex: '^\\d{1,2}\\.?\\d{3}\\.?\\d{3}-[0-9Kk]$', example: '76.841.029-4' },
      paymentRails: {
        instant: { name: 'TEF Instantánea (CCA)', badge: 'T+0 · 24/7 BCCh', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (CCA Chile)', railCode: 'CL-TEF' },
        bankClearing: { name: 'PAC / LBTR Banco Central', badge: 'T+1 · BCCh', feePct: 0, fixedUSD: 0.45, settlement: 'T+0 (LBTR)', railCode: 'CL-LBTR' },
        card: { name: 'Tarjeta Corporate (Transbank)', badge: 'Hasta 12 cuotas · PCI 4.0', feePct: 0.022, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Cuenta Corriente · RUT · SWIFT', f1Label: 'Banco / Cuenta (Santiago)', f1Val: 'Valmont Chile · CC 00-841-0294-1', f2Label: 'RUT / SWIFT', f2Val: 'RUT 76.841.029-4 · VLMTCLRMXXX' }
      },
      taxes: { txTaxName: 'Exento IVA (Servicios Financieros)', domesticTxTaxPct: 0, crossBorderTaxPct: 0.002, creditTaxName: 'Impuesto de Timbres y Estampillas (0,8% máx.)', creditFixedPct: 0.008, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'CAE Anual (Tasa Máxima Convencional CMF)',
        legalFramework: 'Ley 18.010 (TMC CMF) · Ley 21.314',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.34,
        facilities: [
          { key: 'lombard', name: 'Crédito con Garantía Bursátil (Lombard)', short: 'Lombard CL', channel: 'DCV Custody LTV', rateMonth: 0.0068, marginRatio: 0.60, maxTerm: 60 },
          { key: 'consumo', name: 'Crédito de Consumo (TMC CMF)', short: 'Consumo CL', channel: 'CMF · TEF', rateMonth: 0.0115, marginRatio: 0.35, maxTerm: 60 },
          { key: 'uf', name: 'Financiamiento Indexado UF+', short: 'UF+ CL', channel: 'BCCh UF', rateMonth: 0.0045, marginRatio: 0.35, maxTerm: 84 },
          { key: 'refi', name: 'Portabilidad Financiera (Ley 21.236)', short: 'Portabilidad CL', channel: 'Ley 21.236 CMF', rateMonth: 0.0095, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Bolsa de Santiago (nuam)',
        benchmarkName: 'S&P IPSA',
        riskFreeName: 'TPM / TAB',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CMF NCG 472 (Idoneidad)',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'Derechos Bolsa de Santiago (0,05%)',
        dividendWhtPct: 0.35,
        capitalGainsTaxPct: 0.10,
        hasJcp: false,
        localStocks: [
          { ticker: 'SQM-B.SN', name: 'SQM S.A.', market: 'BCS', currency: 'CLP', price: 37800, dy: 0.042 },
          { ticker: 'BSANTANDER.SN', name: 'Banco Santander Chile', market: 'BCS', currency: 'CLP', price: 48.2, dy: 0.056 },
          { ticker: 'CHILE.SN', name: 'Banco de Chile', market: 'BCS', currency: 'CLP', price: 118.5, dy: 0.068 }
        ]
      }
    },

    CO: {
      centralBank: 'Banco de la República (BanRep)',
      securitiesRegulator: 'Superintendencia Financiera (SFC) · AMV',
      fiu: 'UIAF Colombia',
      privacyLaw: { name: 'Ley 1581 de 2012 (Habeas Data · SIC)', code: 'Ley 1581', consentModel: 'opt-in' },
      taxReporting: 'DIAN · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 40000000, authority: 'UIAF / SFC (SARLAFT 4.0)', standard: 'SARLAFT 4.0 · GAFILAT', scaProtocol: 'SFC Autenticación Fuerte (2FA)', scaMandatory: true },
      taxId: { label: 'NIT / Cédula (DIAN)', placeholder: '900.123.456-7', regex: '^\\d{6,10}(-?\\d)?$', example: '901841029-3' },
      paymentRails: {
        instant: { name: 'Bre-B / Transfiya Instant', badge: 'T+0 · BanRep', feePct: 0.002, fixedUSD: 0, settlement: 'T+0 (Bre-B)', railCode: 'CO-BREB' },
        bankClearing: { name: 'PSE / ACH Colombia', badge: 'T+0/T+1 · ACH', feePct: 0.0015, fixedUSD: 0.35, settlement: 'T+0 (PSE)', railCode: 'CO-PSE' },
        card: { name: 'Tarjeta Corporate (Cuotas)', badge: 'Hasta 12x · PCI 4.0', feePct: 0.025, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Cuenta · NIT · ACH / SWIFT', f1Label: 'Cuenta (Bogotá)', f1Val: 'Valmont Colombia · CC 481-029410-88', f2Label: 'NIT / SWIFT', f2Val: 'NIT 901841029-3 · VLMTCOBBXXX' }
      },
      taxes: { txTaxName: 'GMF 4x1000 (0,40%)', domesticTxTaxPct: 0.004, crossBorderTaxPct: 0.004, creditTaxName: 'GMF 4x1000 Desembolso', creditFixedPct: 0.004, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'EA (Tasa de Usura SFC)',
        legalFramework: 'Ley 1527 (Libranza) · Tasa Usura SFC',
        maxDtiRatio: 0.50,
        usuryCapAnnualPct: 0.27,
        facilities: [
          { key: 'libranza', name: 'Crédito por Libranza (Ley 1527 · Máx. 50%)', short: 'Libranza CO', channel: 'RUES · Descuento Nómina', rateMonth: 0.0138, marginRatio: 0.50, maxTerm: 72 },
          { key: 'lombard', name: 'Crédito Lombard / Repo BVC', short: 'Lombard CO', channel: 'Deceval Custody', rateMonth: 0.0098, marginRatio: 0.60, maxTerm: 48 },
          { key: 'corporate', name: 'Línea Corporativa IBR+', short: 'IBR+ CO', channel: 'CENIT / BanRep', rateMonth: 0.0112, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Compra de Cartera (Portabilidad)', short: 'Compra Cartera', channel: 'Open Finance SFC', rateMonth: 0.0120, marginRatio: 0.50, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'BVC (Bolsa de Valores de Colombia · nuam)',
        benchmarkName: 'MSCI COLCAP',
        riskFreeName: 'IBR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SFC · AMV Asesoría Financiera',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'BVC / Deceval (0,05%)',
        dividendWhtPct: 0.20,
        capitalGainsTaxPct: 0.15,
        hasJcp: false,
        localStocks: [
          { ticker: 'PFBCOLOM.CL', name: 'Bancolombia Pref.', market: 'BVC', currency: 'COP', price: 37200, dy: 0.095 },
          { ticker: 'ECOPETROL.CL', name: 'Ecopetrol S.A.', market: 'BVC', currency: 'COP', price: 1840, dy: 0.112 },
          { ticker: 'ISA.CL', name: 'Interconexión Eléctrica ISA', market: 'BVC', currency: 'COP', price: 17900, dy: 0.052 }
        ]
      }
    },

    KR: {
      centralBank: 'Bank of Korea (BOK / 한국은행)',
      securitiesRegulator: 'FSC · FSS',
      fiu: 'KoFIU (Korea FIU)',
      privacyLaw: { name: 'PIPA (Personal Information Protection Act)', code: 'PIPA KR', consentModel: 'opt-in' },
      taxReporting: 'NTS · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000000, authority: 'KoFIU / FSS', standard: 'FTRA (Financial Transaction Reports Act)', scaProtocol: 'FSC Joint Certificate / Biometric 2FA', scaMandatory: true },
      taxId: { label: 'BRN (사업자등록번호) / RRN', placeholder: '123-45-67890', regex: '^(\\d{3}-?\\d{2}-?\\d{5}|\\d{6}-?\\d{7})$', example: '211-88-41029' },
      paymentRails: {
        instant: { name: 'KFTC Instant / Open Banking', badge: 'T+0 · 24/7 BOK', feePct: 0.0012, fixedUSD: 0, settlement: 'T+0 (KFTC)', railCode: 'KR-KFTC' },
        bankClearing: { name: 'BOK-Wire+ / CMS Direct', badge: 'T+0 · BOK', feePct: 0, fixedUSD: 0.40, settlement: 'T+0 (BOK-Wire+)', railCode: 'KR-BOKWIRE' },
        card: { name: 'Corporate Card (KR)', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'KFTC Bank Code · Account · SWIFT', f1Label: 'Bank / Account (Seoul)', f1Val: 'Bank 004 · 841029-04-112901', f2Label: 'BIC / SWIFT', f2Val: 'VLMTKRSEXXX · Yeouido Seoul' }
      },
      taxes: { txTaxName: 'VAT Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Stamp Duty (Tiered)', creditFixedPct: 0.0005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (Statutory 20% Cap · FSC)',
        legalFramework: 'Interest Limitation Act (20% Cap) · DSR 40%',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.20,
        facilities: [
          { key: 'lombard', name: 'Securities Collateral Loan (주식담보대출)', short: 'Lombard KR', channel: 'KSD Custody', rateMonth: 0.0048, marginRatio: 0.60, maxTerm: 48 },
          { key: 'dsr', name: 'DSR-Compliant Credit Facility (Max 40%)', short: 'DSR Credit', channel: 'KFTC Open Banking', rateMonth: 0.0052, marginRatio: 0.40, maxTerm: 60 },
          { key: 'corporate', name: 'Corporate COFIX+ Facility', short: 'COFIX+ KR', channel: 'BOK-Wire+', rateMonth: 0.0044, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Online Loan Switching (대환대출)', short: 'Refi KR', channel: 'FSC Switching Platform', rateMonth: 0.0046, marginRatio: 0.40, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Korea Exchange (KRX)',
        benchmarkName: 'KOSPI',
        riskFreeName: 'KOFR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FSC Financial Consumer Protection Act',
        exchangeFeePct: 0.0018,
        exchangeFeeLabel: 'KRX Securities Transaction Tax (0.18%)',
        dividendWhtPct: 0.154,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: '005930.KS', name: 'Samsung Electronics', market: 'KRX', currency: 'KRW', price: 58400, dy: 0.025 },
          { ticker: '000660.KS', name: 'SK hynix Inc.', market: 'KRX', currency: 'KRW', price: 184500, dy: 0.007 },
          { ticker: '105560.KS', name: 'KB Financial Group', market: 'KRX', currency: 'KRW', price: 89200, dy: 0.036 }
        ]
      }
    }
  };

  /* ==========================================================================
     TIER 2 / TIER 3 — REGIONAL BLOC TEMPLATES & UNIVERSAL FALLBACK BUILDER
     ========================================================================== */
  const BLOC_PRESETS = {
    EU_EURO: {
      centralBank: 'European Central Bank (ECB)',
      securitiesRegulator: 'ESMA · National NCA',
      privacyLaw: { name: 'GDPR (EU 2016/679)', code: 'GDPR', consentModel: 'opt-in' },
      taxReporting: 'EU DAC8 · OECD CRS · FATCA IGA',
      amlThresholdUSD: 10800,
      amlStandard: 'EU AMLD6 / AMLR · EU AMLA',
      scaProtocol: 'EU PSD2 Strong Customer Authentication (SCA)',
      scaMandatory: true,
      instantRail: { name: 'SEPA Instant (SCT Inst)', badge: 'T+0 · 10s ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (<10s TIPS)', railCode: 'SEPA-INST' },
      clearingRail: { name: 'SEPA Credit / Direct Debit', badge: 'T+1 · EPC', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (SEPA)', railCode: 'SEPA-SCT' },
      effectiveRateLabel: 'TAEG / APRC (EU CCD2)',
      creditFramework: 'EU Consumer Credit Directive (CCD2 2023/2225)',
      maxDtiRatio: 0.35,
      usuryCapAnnualPct: 0.21,
      benchmarkName: 'EURO STOXX 50',
      riskFreeName: '€STR',
      settlementCycle: 'T+2',
      suitabilityNorm: 'EU MiFID II · ESMA'
    },
    EU_NON_EURO: {
      centralBank: 'National Central Bank (ESCB)',
      securitiesRegulator: 'ESMA · National NCA',
      privacyLaw: { name: 'GDPR (EU 2016/679)', code: 'GDPR', consentModel: 'opt-in' },
      taxReporting: 'EU DAC8 · OECD CRS · FATCA IGA',
      amlThresholdUSD: 10800,
      amlStandard: 'EU AMLD6 / AMLR · EU AMLA',
      scaProtocol: 'EU PSD2 Strong Customer Authentication (SCA)',
      scaMandatory: true,
      instantRail: { name: 'Domestic Instant / SEPA Inst', badge: 'T+0 · 24/7', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (Instant)', railCode: 'EU-INST' },
      clearingRail: { name: 'SEPA / Domestic RTGS', badge: 'T+1 · EPC', feePct: 0, fixedUSD: 0.50, settlement: 'T+1 (RTGS)', railCode: 'EU-RTGS' },
      effectiveRateLabel: 'APRC / TAEG (EU CCD2)',
      creditFramework: 'EU Consumer Credit Directive (CCD2)',
      maxDtiRatio: 0.38,
      usuryCapAnnualPct: 0.24,
      benchmarkName: 'STOXX Europe 600',
      riskFreeName: 'ECB / National Rate',
      settlementCycle: 'T+2',
      suitabilityNorm: 'EU MiFID II · ESMA'
    },
    EEA: {
      centralBank: 'National Central Bank (EEA)',
      securitiesRegulator: 'National FSA · EFTA Surveillance',
      privacyLaw: { name: 'GDPR (EEA Incorporated)', code: 'EEA GDPR', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · FATCA IGA',
      amlThresholdUSD: 11000,
      amlStandard: 'EEA AMLD6 · FATF',
      scaProtocol: 'PSD2 SCA (EEA)',
      scaMandatory: true,
      instantRail: { name: 'Domestic Instant / SEPA Inst', badge: 'T+0 · 24/7', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (Instant)', railCode: 'EEA-INST' },
      clearingRail: { name: 'SEPA / Domestic RTGS', badge: 'T+1 · ISO 20022', feePct: 0, fixedUSD: 0.50, settlement: 'T+1', railCode: 'EEA-RTGS' },
      effectiveRateLabel: 'APR / Effective Rate (EEA)',
      creditFramework: 'EEA Consumer Credit Framework',
      maxDtiRatio: 0.35,
      usuryCapAnnualPct: 0.20,
      benchmarkName: 'Nordic / Europe Index',
      riskFreeName: 'Policy Rate',
      settlementCycle: 'T+2',
      suitabilityNorm: 'MiFID II (EEA)'
    },
    GCC: {
      centralBank: 'National Central Bank (GCC)',
      securitiesRegulator: 'Capital Markets Authority',
      privacyLaw: { name: 'National Personal Data Protection Law (PDPL)', code: 'GCC PDPL', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · FATCA Model 1',
      amlThresholdUSD: 15000,
      amlStandard: 'MENAFATF · FATF 40 Recommendations',
      scaProtocol: 'National Digital ID / 2FA',
      scaMandatory: true,
      instantRail: { name: 'GCC Instant / AFAQ RTGS', badge: 'T+0 · 24/7', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (AFAQ)', railCode: 'GCC-AFAQ' },
      clearingRail: { name: 'Domestic RTGS / Direct Debit', badge: 'T+0 · ISO 20022', feePct: 0, fixedUSD: 0.60, settlement: 'T+0', railCode: 'GCC-RTGS' },
      effectiveRateLabel: 'Profit Rate / APR (AAOIFI Sharia)',
      creditFramework: 'Central Bank Responsible Lending · AAOIFI Sharia',
      maxDtiRatio: 0.40,
      usuryCapAnnualPct: 0.20,
      benchmarkName: 'MSCI GCC Countries',
      riskFreeName: 'Interbank Rate',
      settlementCycle: 'T+2',
      suitabilityNorm: 'CMA Suitability · Sharia Governance'
    },
    ASEAN: {
      centralBank: 'National Central Bank (ASEAN)',
      securitiesRegulator: 'National Securities Commission (ACMF)',
      privacyLaw: { name: 'PDPA / National Data Protection Law', code: 'ASEAN PDPA', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · FATCA IGA',
      amlThresholdUSD: 15000,
      amlStandard: 'APG / FATF 40 Recommendations',
      scaProtocol: 'Central Bank 2FA · QR ISO 20022',
      scaMandatory: true,
      instantRail: { name: 'Regional QR Instant Payment', badge: 'T+0 · 24/7 ASEAN', feePct: 0.002, fixedUSD: 0, settlement: 'T+0 (ASEAN QR)', railCode: 'ASEAN-QR' },
      clearingRail: { name: 'Domestic RTGS / ACH', badge: 'T+1 · ISO 20022', feePct: 0, fixedUSD: 0.50, settlement: 'T+1', railCode: 'ASEAN-RTGS' },
      effectiveRateLabel: 'EIR (Effective Interest Rate)',
      creditFramework: 'Central Bank Consumer Credit Regs',
      maxDtiRatio: 0.45,
      usuryCapAnnualPct: 0.28,
      benchmarkName: 'FTSE ASEAN 40',
      riskFreeName: 'Policy Rate',
      settlementCycle: 'T+2',
      suitabilityNorm: 'ACMF / National SEC Suitability'
    },
    WAEMU: {
      centralBank: 'BCEAO (Banque Centrale des États de l\'Afrique de l\'Ouest)',
      securitiesRegulator: 'AMF-UMOA · BRVM',
      privacyLaw: { name: 'ECOWAS Supplementary Act / National DPA', code: 'ECOWAS DPA', consentModel: 'opt-in' },
      taxReporting: 'UEMOA Fiscal · OECD CRS (Phased)',
      amlThresholdUSD: 15000,
      amlStandard: 'GIABA · Directive UEMOA LBC/FT',
      scaProtocol: 'BCEAO PI-SPI 2FA',
      scaMandatory: true,
      instantRail: { name: 'PI-SPI BCEAO Instant (XOF)', badge: 'T+0 · UEMOA', feePct: 0.0025, fixedUSD: 0, settlement: 'T+0 (PI-SPI)', railCode: 'UEMOA-PISPI' },
      clearingRail: { name: 'STAR-UEMOA / SICA-UEMOA', badge: 'T+1 · BCEAO', feePct: 0, fixedUSD: 0.80, settlement: 'T+1 (STAR)', railCode: 'UEMOA-STAR' },
      effectiveRateLabel: 'TEG (Taux d\'Usure BCEAO)',
      creditFramework: 'Loi Uniforme UEMOA · Plafond Usure BCEAO',
      maxDtiRatio: 0.33,
      usuryCapAnnualPct: 0.15,
      benchmarkName: 'BRVM Composite',
      riskFreeName: 'Taux Directeur BCEAO',
      settlementCycle: 'T+3',
      suitabilityNorm: 'AMF-UMOA'
    },
    CEMAC: {
      centralBank: 'BEAC (Banque des États de l\'Afrique Centrale)',
      securitiesRegulator: 'COSUMAF · BVMAC',
      privacyLaw: { name: 'CEMAC Data Protection Framework', code: 'CEMAC DPA', consentModel: 'opt-in' },
      taxReporting: 'CEMAC Fiscal · FATF Compliance',
      amlThresholdUSD: 15000,
      amlStandard: 'GABAC · Règlement CEMAC LBC/FT',
      scaProtocol: 'GIMAC / BEAC 2FA',
      scaMandatory: true,
      instantRail: { name: 'GIMACPAY Instant (XAF)', badge: 'T+0 · CEMAC', feePct: 0.0025, fixedUSD: 0, settlement: 'T+0 (GIMAC)', railCode: 'CEMAC-GIMAC' },
      clearingRail: { name: 'SYGMA / SYSTAC (BEAC)', badge: 'T+1 · BEAC', feePct: 0, fixedUSD: 0.80, settlement: 'T+1 (SYGMA)', railCode: 'CEMAC-SYGMA' },
      effectiveRateLabel: 'TEG (BEAC / COBAC)',
      creditFramework: 'Règlement COBAC · Usure CEMAC',
      maxDtiRatio: 0.33,
      usuryCapAnnualPct: 0.18,
      benchmarkName: 'BVMAC Index',
      riskFreeName: 'TIAO BEAC',
      settlementCycle: 'T+3',
      suitabilityNorm: 'COSUMAF'
    },
    ECCU: {
      centralBank: 'Eastern Caribbean Central Bank (ECCB)',
      securitiesRegulator: 'ECSRC (Eastern Caribbean Securities)',
      privacyLaw: { name: 'ECCU Data Protection Act', code: 'ECCU DPA', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · US FATCA IGA',
      amlThresholdUSD: 10000,
      amlStandard: 'CFATF · FATF 40 Recommendations',
      scaProtocol: 'ECCB 2FA · 3DS2',
      scaMandatory: true,
      instantRail: { name: 'ECCB Instant / RTGS (XCD)', badge: 'T+0 · ECCB', feePct: 0.002, fixedUSD: 0, settlement: 'T+0 (ECCB)', railCode: 'ECCU-INST' },
      clearingRail: { name: 'ECACH Clearing', badge: 'T+1 · ECCB', feePct: 0, fixedUSD: 0.75, settlement: 'T+1 (ECACH)', railCode: 'ECCU-ACH' },
      effectiveRateLabel: 'APR (ECCB Disclosure)',
      creditFramework: 'ECCB Uniform Banking Act',
      maxDtiRatio: 0.40,
      usuryCapAnnualPct: 0.24,
      benchmarkName: 'ECSE Index',
      riskFreeName: 'ECCB Discount Rate',
      settlementCycle: 'T+2',
      suitabilityNorm: 'ECSRC Securities Act'
    }
  };

  /* ==========================================================================
     CURRENCY CONVERSION & FORMATTING UTILITIES
     ========================================================================== */
  const getCurrencyMeta = (curr) => {
    const m = CURRENCIES[curr] || CURRENCIES.USD;
    return { code: CURRENCIES[curr] ? curr : 'USD', symbol: m[0], decimals: m[1], refRate: m[2], name: m[3] };
  };

  const getRatePerUSD = (curr) => fxRatesPerUSD[curr] || (CURRENCIES[curr] && CURRENCIES[curr][2]) || 1;

  const convertAmount = (amount, fromCurr, toCurr) => {
    if (!Number.isFinite(amount)) return 0;
    if (fromCurr === toCurr) return amount;
    const usd = amount / getRatePerUSD(fromCurr);
    return usd * getRatePerUSD(toCurr);
  };

  const getUiLocale = (lang) => {
    const map = {
      pt: 'pt-BR',
      en: 'en-US',
      es: 'es-ES',
      fr: 'fr-FR',
      de: 'de-DE',
      it: 'it-IT',
      zh: 'zh-CN',
      ja: 'ja-JP',
      ar: 'ar-SA'
    };
    const l = (lang || (document.documentElement.lang || 'pt').slice(0, 2)).toLowerCase();
    return map[l] || 'en-US';
  };

  const formatMoney = (amount, currency = 'USD', lang) => {
    const meta = getCurrencyMeta(currency);
    const val = Number.isFinite(amount) ? amount : 0;
    try {
      return new Intl.NumberFormat(getUiLocale(lang), {
        style: 'currency',
        currency: meta.code,
        minimumFractionDigits: meta.decimals,
        maximumFractionDigits: meta.decimals
      }).format(val);
    } catch (_) {
      return `${meta.symbol} ${val.toFixed(meta.decimals)}`;
    }
  };

  const formatShortMoney = (amount, currency = 'USD') => {
    const meta = getCurrencyMeta(currency);
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1e9) return `${sign}${meta.symbol}${(abs / 1e9).toFixed(1)}B`;
    if (abs >= 1e6) return `${sign}${meta.symbol}${(abs / 1e6).toFixed(1)}M`;
    if (abs >= 1e3) return `${sign}${meta.symbol}${Math.round(abs / 1e3)}k`;
    return `${sign}${meta.symbol}${abs.toFixed(meta.decimals === 0 ? 0 : 0)}`;
  };

  /* ==========================================================================
     OPTIONAL LIVE FX SYNC (WITH INSTANT OFFLINE FALLBACK)
     ========================================================================== */
  const loadCachedFx = () => {
    try {
      const raw = window.localStorage.getItem(FX_CACHE_KEY);
      if (!raw) return false;
      const sec = window.VALMONT_SECURITY;
      const parsed = sec ? sec.safeJsonParse(raw, null) : JSON.parse(raw);
      if (parsed && parsed.rates && typeof parsed.ts === 'number' && Date.now() - parsed.ts < FX_CACHE_TTL_MS) {
        let applied = 0;
        Object.keys(CURRENCIES).forEach((code) => {
          const candidate = parsed.rates[code];
          const refRate = CURRENCIES[code][2];
          const ok = sec ? sec.isPlausibleFxRate(candidate, refRate) : (typeof candidate === 'number' && candidate > 0);
          if (ok) {
            fxRatesPerUSD[code] = candidate;
            applied++;
          }
        });
        if (applied > 0) {
          fxSource = 'live-cached';
          fxUpdatedAt = sec ? sec.sanitizeText(parsed.date || fxUpdatedAt, 32) : (parsed.date || fxUpdatedAt);
          return true;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
    return false;
  };

  const syncLiveFxRates = async () => {
    if (loadCachedFx()) return { source: fxSource, updatedAt: fxUpdatedAt };
    if (typeof fetch !== 'function') return { source: fxSource, updatedAt: fxUpdatedAt };
    const fxUrl = 'https://open.er-api.com/v6/latest/USD';
    const sec = window.VALMONT_SECURITY;
    if (sec && !sec.isSafeExternalUrl(fxUrl, ['open.er-api.com'])) {
      return { source: fxSource, updatedAt: fxUpdatedAt };
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(fxUrl, {
        signal: controller.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      });
      clearTimeout(timer);
      if (!res.ok) return { source: fxSource, updatedAt: fxUpdatedAt };
      const data = await res.json();
      if (data && data.result === 'success' && data.rates && typeof data.rates === 'object') {
        const safeRates = {};
        Object.keys(CURRENCIES).forEach((code) => {
          const candidate = data.rates[code];
          const refRate = CURRENCIES[code][2];
          const ok = sec ? sec.isPlausibleFxRate(candidate, refRate) : (typeof candidate === 'number' && candidate > 0);
          if (ok) {
            fxRatesPerUSD[code] = candidate;
            safeRates[code] = candidate;
          }
        });
        fxSource = 'live-api';
        fxUpdatedAt = sec
          ? sec.sanitizeText((data.time_last_update_utc || '').slice(0, 16) || new Date().toISOString().slice(0, 10), 32)
          : ((data.time_last_update_utc || '').slice(0, 16) || new Date().toISOString().slice(0, 10));
        try {
          window.localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ ts: Date.now(), date: fxUpdatedAt, rates: safeRates }));
        } catch (_) {
          // Ignore storage quota errors
        }
        document.dispatchEvent(new CustomEvent('valmont:fxupdated', { detail: { source: fxSource, updatedAt: fxUpdatedAt } }));
      }
    } catch (_) {
      // Offline / blocked network: embedded reference rates remain active seamlessly
    }
    return { source: fxSource, updatedAt: fxUpdatedAt };
  };

  /* ==========================================================================
     3-TIER REGIME RESOLVER (COVERS ALL 248 JURISDICTIONS)
     ========================================================================== */
  const resolveSanctions = (j) => {
    if (SANCTIONED_CODES.has(j.code)) {
      return {
        level: 'sanctioned',
        label: 'OFAC / UN / FATF High-Risk Sanctioned',
        reason: 'Comprehensive international financial sanctions active; cross-border SWIFT clearing restricted.',
        blockWire: true
      };
    }
    if (j.status === 'limited' && j.code !== 'XK' && j.code !== 'PS') {
      return {
        level: 'restricted',
        label: 'Limited Recognition · Restricted SWIFT Access',
        reason: 'Territory outside standard ISO/SWIFT correspondent banking network; manual compliance & legal clearance required.',
        blockWire: true
      };
    }
    if (ENHANCED_MONITORING_CODES.has(j.code)) {
      return {
        level: 'enhanced',
        label: 'FATF Enhanced Due Diligence (EDD)',
        reason: 'Jurisdiction subject to heightened AML/CFT monitoring or offshore economic substance review.',
        blockWire: false
      };
    }
    return {
      level: 'standard',
      label: 'Standard Risk-Based FATF / KYC',
      reason: 'Compliant with international correspondent banking & FATF standards.',
      blockWire: false
    };
  };

  const resolveMacroMeta = (j) => {
    const m = COUNTRY_META[j.code];
    if (m) {
      return {
        fiscalYear: m[0],
        bankingWeek: m[1],
        depositInsurance: m[2],
        fxRegime: m[3],
        policyRateLabel: m[4]
      };
    }
    const isSunThu = SUN_THU_SET.has(j.code);
    const isEu = j.bloc === 'EU_EURO' || j.bloc === 'EU_NON_EURO' || j.bloc === 'EEA';
    const isCfa = j.bloc === 'WAEMU' || j.bloc === 'CEMAC';
    const isUsdPeg = j.currency === 'USD' || j.bloc === 'ECCU' || j.bloc === 'GCC';
    return {
      fiscalYear: j.region === 'OCEANIA' ? 'Jul–Jun' : 'Jan–Dec',
      bankingWeek: isSunThu ? 'Sun–Thu' : 'Mon–Fri',
      depositInsurance: isEu
        ? 'EU DGS · €100,000'
        : j.status === 'territory'
        ? `${j.nameEn} Ring-Fenced Custody`
        : `${j.nameEn} Deposit Protection Scheme`,
      fxRegime: isCfa
        ? 'EUR Pegged (CFA Franc Zone)'
        : isUsdPeg
        ? 'USD Pegged / Dollarized'
        : isEu
        ? 'Free-Floating · Open Capital'
        : 'Managed / Central Bank Regulated',
      policyRateLabel: isEu ? 'ECB / National Policy Rate' : `${j.code} Central Bank Policy Rate`
    };
  };

  // Compute next valid banking business date respecting Sun-Thu vs Mon-Fri calendar
  const nextBusinessDateISO = (businessDaysAhead = 5, code) => {
    const reg = getRegime(code);
    const isSunThu = reg && reg.macro && reg.macro.bankingWeek === 'Sun–Thu';
    const dt = new Date();
    let added = 0;
    while (added < businessDaysAhead) {
      dt.setDate(dt.getDate() + 1);
      const day = dt.getDay(); // 0=Sun, 5=Fri, 6=Sat
      const isWeekend = isSunThu ? (day === 5 || day === 6) : (day === 0 || day === 6);
      if (!isWeekend) added++;
    }
    return dt.toISOString().slice(0, 10);
  };

  const buildUniversalRegime = (j) => {
    const t1 = TIER1_PROFILES[j.code] || EXTRA_TIER1[j.code];
    const parentT1 = j.parentCode ? (TIER1_PROFILES[j.parentCode] || EXTRA_TIER1[j.parentCode]) : null;
    const bloc = BLOC_PRESETS[j.bloc] || null;
    const sanctions = resolveSanctions(j);
    const macro = resolveMacroMeta(j);
    const shariaDefault = SHARIA_COUNTRIES.has(j.code);
    const curr = j.currency;
    const capitalStr = (j.capitals && j.capitals[0]) || j.nameEn;

    if (t1) {
      return {
        code: j.code,
        tier: 1,
        country: j,
        macro,
        centralBank: t1.centralBank,
        securitiesRegulator: t1.securitiesRegulator,
        fiu: t1.fiu,
        privacyLaw: t1.privacyLaw,
        taxReporting: t1.taxReporting,
        sanctions,
        aml: t1.aml,
        taxId: {
          ...t1.taxId,
          validate: (val) => new RegExp(t1.taxId.regex, 'i').test(String(val || '').trim())
        },
        paymentRails: {
          instant: { key: 'pix', ...t1.paymentRails.instant },
          card: { key: 'card', ...t1.paymentRails.card },
          bankClearing: { key: 'boleto', ...t1.paymentRails.bankClearing },
          swift: { key: 'swift', name: 'Wire / SWIFT ISO 20022', badge: `Cross-Border · ${curr}`, feePct: 0.0065, fixedUSD: 0, settlement: 'T+1 ISO 20022', railCode: 'SWIFT-MT-MX' },
          recurring: { key: 'recurring', name: 'Recurring / Direct Debit', badge: 'Auto Mandate', feePct: 0.008, fixedUSD: 0, settlement: 'T+1 Auto', railCode: 'AUTO-DD' },
          escrow: { key: 'escrow', name: 'Escrow & M&A Custody', badge: 'Ring-Fenced', feePct: 0.0035, fixedUSD: 0, settlement: 'Escrow Custody', railCode: 'ESCROW' },
          bankAccountFormat: t1.paymentRails.bankAccountFormat
        },
        taxes: t1.taxes,
        credit: {
          ...t1.credit,
          shariaDefault: Boolean(t1.credit.shariaDefault || shariaDefault)
        },
        equities: t1.equities
      };
    }

    // Tier 2 (Territory inheriting parent or Bloc) & Tier 3 (Universal Sovereign)
    const thresholdUSD = bloc ? bloc.amlThresholdUSD : 15000;
    const thresholdLocal = Math.round(convertAmount(thresholdUSD, 'USD', curr));
    const ibanPrefix = j.code.slice(0, 2);
    const bicCountry = j.code.slice(0, 2);

    const centralBank = bloc
      ? `${bloc.centralBank} (${j.nameEn})`
      : parentT1
      ? `${j.nameEn} Monetary Authority / ${parentT1.centralBank}`
      : `Central Bank of ${j.nameEn}`;

    const securitiesRegulator = bloc
      ? bloc.securitiesRegulator
      : parentT1
      ? `${j.nameEn} FSC · ${parentT1.securitiesRegulator}`
      : `${j.nameEn} Financial Supervisory Authority`;

    const fiu = `${j.nameEn} FIU (Egmont / FATF-FSRB)`;
    const privacyLaw = bloc
      ? bloc.privacyLaw
      : parentT1
      ? { name: `${j.nameEn} DPA · ${parentT1.privacyLaw.name}`, code: parentT1.privacyLaw.code, consentModel: parentT1.privacyLaw.consentModel }
      : { name: `${j.nameEn} Data Privacy & Banking Secrecy Law`, code: `${j.code} DPA`, consentModel: 'opt-in' };

    const taxReporting = bloc
      ? bloc.taxReporting
      : j.status === 'territory'
      ? 'OECD CRS · US FATCA IGA · Economic Substance'
      : 'OECD CRS · FATCA · ISO 20022 Compliance';

    const instantRail = bloc
      ? { key: 'pix', ...bloc.instantRail }
      : parentT1
      ? { key: 'pix', ...parentT1.paymentRails.instant, badge: `T+0 · ${curr}` }
      : { key: 'pix', name: `${j.nameEn} Instant RTGS`, badge: `T+0 · ${curr}`, feePct: 0.0022, fixedUSD: 0, settlement: 'T+0 (Domestic RTGS)', railCode: `${j.code}-RTGS` };

    const bankClearing = bloc
      ? { key: 'boleto', ...bloc.clearingRail }
      : parentT1
      ? { key: 'boleto', ...parentT1.paymentRails.bankClearing }
      : { key: 'boleto', name: 'Domestic Bank Clearing / ACH', badge: `T+1 · ${curr}`, feePct: 0.001, fixedUSD: 0.65, settlement: 'T+1 (Local Clearing)', railCode: `${j.code}-ACH` };

    const bankAccountFormat =
      j.region === 'EUROPE' || j.region === 'MIDDLE_EAST'
        ? {
            label: `IBAN (${ibanPrefix}) · BIC / SWIFT`,
            f1Label: `IBAN (${capitalStr})`,
            f1Val: `${ibanPrefix}42 0076 2011 6238 5295`,
            f2Label: 'BIC / SWIFT',
            f2Val: `VLMT${bicCountry}22XXX · ${capitalStr}`
          }
        : {
            label: `Domestic Routing (${j.code}) · SWIFT BIC`,
            f1Label: `Local Clearing (${capitalStr})`,
            f1Val: `${j.code}-001 · Acct 8410-294810 (${curr})`,
            f2Label: 'BIC / SWIFT',
            f2Val: `VLMT${bicCountry}22XXX · ISO 20022`
          };

    const facilities = shariaDefault
      ? [
          { key: 'murabaha', name: `Murabaha Financing (${j.nameEn} Sharia Zero-Riba)`, short: 'Murabaha', channel: 'AAOIFI Sharia Board', rateMonth: 0.0044, marginRatio: 0.35, maxTerm: 60, sharia: true },
          { key: 'ijara', name: 'Ijara Asset-Backed Lease (Sharia)', short: 'Ijara', channel: 'Islamic Asset Custody', rateMonth: 0.0039, marginRatio: 0.35, maxTerm: 60, sharia: true },
          { key: 'lombard', name: 'Sukuk / Securities Collateral Facility', short: 'Sukuk LTV', channel: 'Private Custody', rateMonth: 0.0036, marginRatio: 0.60, maxTerm: 48, sharia: true },
          { key: 'refi', name: 'Sharia Buyout / Early Settlement', short: 'Buyout', channel: 'Local RTGS', rateMonth: 0.0041, marginRatio: 0.35, maxTerm: 60, sharia: true }
        ]
      : [
          { key: 'lombard', name: `Private Lombard Credit (${curr})`, short: 'Lombard', channel: 'Global Custody LTV', rateMonth: 0.0048, marginRatio: 0.60, maxTerm: 60 },
          { key: 'payroll', name: `Payroll / Salary-Backed Credit (${j.code})`, short: 'Payroll Credit', channel: 'Local Clearing', rateMonth: 0.0078, marginRatio: bloc ? bloc.maxDtiRatio : 0.35, maxTerm: 60 },
          { key: 'corporate', name: `Corporate Executive Facility (${curr})`, short: 'Corporate Credit', channel: 'ISO 20022 Wire', rateMonth: 0.0064, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Debt Refinancing & Portability', short: 'Portability', channel: 'Open Banking / RTGS', rateMonth: 0.0058, marginRatio: bloc ? bloc.maxDtiRatio : 0.35, maxTerm: 72 }
        ];

    const localStocks = parentT1
      ? parentT1.equities.localStocks
      : [
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.50, dy: 0.0132 },
          { ticker: 'AAPL', name: 'Apple Inc.', market: 'NASDAQ', currency: 'USD', price: 248.40, dy: 0.0045 },
          { ticker: 'MSFT', name: 'Microsoft Corp.', market: 'NASDAQ', currency: 'USD', price: 446.20, dy: 0.0072 },
          { ticker: 'NESN.SW', name: 'Nestlé S.A.', market: 'SIX', currency: 'CHF', price: 86.40, dy: 0.035 }
        ];

    return {
      code: j.code,
      tier: parentT1 || bloc ? 2 : 3,
      country: j,
      macro,
      centralBank,
      securitiesRegulator,
      fiu,
      privacyLaw,
      taxReporting,
      sanctions,
      aml: {
        thresholdLocal,
        authority: fiu,
        standard: bloc ? bloc.amlStandard : 'FATF 40 Recommendations · Local AML Act',
        scaProtocol: bloc ? bloc.scaProtocol : 'Strong 2FA · ISO 20022 Auth',
        scaMandatory: bloc ? bloc.scaMandatory : true
      },
      taxId: {
        label: `Tax ID / TIN (${j.code})`,
        placeholder: `${j.code}-TIN / Company Reg. No.`,
        regex: '^[A-Za-z0-9./ -]{5,24}$',
        example: `${j.code}-84102945`,
        validate: (val) => /^[A-Za-z0-9./ -]{5,24}$/.test(String(val || '').trim())
      },
      paymentRails: {
        instant: instantRail,
        card: { key: 'card', name: 'Corporate Card & Link', badge: '3DS2 · PCI-DSS v4.0', feePct: 0.0225, fixedUSD: 0, settlement: 'T+2 (PCI 4.0)', maxInstallments: j.region === 'AMERICAS' ? 12 : 1, requires3ds2: true },
        bankClearing,
        swift: { key: 'swift', name: 'Wire / SWIFT ISO 20022', badge: `Cross-Border · ${curr}`, feePct: 0.0065, fixedUSD: 0, settlement: sanctions.blockWire ? 'Restricted / Manual' : 'T+1 ISO 20022', railCode: 'SWIFT-MX' },
        recurring: { key: 'recurring', name: 'Recurring / Direct Debit', badge: 'Auto Mandate', feePct: 0.008, fixedUSD: 0, settlement: 'T+1 Auto', railCode: 'AUTO-DD' },
        escrow: { key: 'escrow', name: 'Escrow & M&A Custody', badge: 'Ring-Fenced', feePct: 0.0035, fixedUSD: 0, settlement: 'Escrow Custody', railCode: 'ESCROW' },
        bankAccountFormat
      },
      taxes: {
        txTaxName: j.status === 'territory' ? 'Tax-Neutral / Exempt (0%)' : 'Cross-Border FX / WHT Est.',
        domesticTxTaxPct: 0,
        crossBorderTaxPct: j.status === 'territory' ? 0 : 0.0015,
        creditTaxName: 'Exempt (0%)',
        creditFixedPct: 0,
        creditDailyPct: 0
      },
      credit: {
        effectiveRateLabel: shariaDefault ? 'Profit Rate (AAOIFI Sharia)' : (bloc ? bloc.effectiveRateLabel : `APR (${j.code} Central Bank)`),
        legalFramework: shariaDefault ? 'AAOIFI Sharia Standards · Zero-Riba' : (bloc ? bloc.creditFramework : `${j.nameEn} Banking & Credit Supervision`),
        maxDtiRatio: bloc ? bloc.maxDtiRatio : 0.38,
        usuryCapAnnualPct: bloc ? bloc.usuryCapAnnualPct : 0.28,
        shariaDefault,
        facilities
      },
      equities: {
        exchange: parentT1 ? parentT1.equities.exchange : `${j.nameEn} Exchange · Global Access`,
        benchmarkName: bloc ? bloc.benchmarkName : (parentT1 ? parentT1.equities.benchmarkName : 'MSCI World'),
        riskFreeName: bloc ? bloc.riskFreeName : 'Policy Rate',
        settlementCycle: bloc ? bloc.settlementCycle : 'T+2',
        suitabilityNorm: bloc ? bloc.suitabilityNorm : `${securitiesRegulator} Suitability`,
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'Exchange & Clearing Fees (0.05%)',
        dividendWhtPct: j.status === 'territory' ? 0 : 0.15,
        capitalGainsTaxPct: j.status === 'territory' ? 0 : 0.15,
        hasJcp: false,
        localStocks
      }
    };
  };

  // Cache resolved regimes
  const regimeCache = new Map();
  const getRegime = (code) => {
    const c = (code || activeCountryCode || 'BR').toUpperCase();
    const j = BY_CODE.get(c) || BY_CODE.get('BR') || JURISDICTIONS[0];
    if (!j) return null;
    if (!regimeCache.has(j.code)) {
      regimeCache.set(j.code, buildUniversalRegime(j));
    }
    return regimeCache.get(j.code);
  };

  /* ==========================================================================
     SEARCH & ACTIVE COUNTRY STATE
     ========================================================================== */
  const normalizeSearch = (str) =>
    String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const displayNamesCache = new Map();
  const getLocalizedCountryName = (country, lang) => {
    if (!country) return '';
    const l = (lang || (document.documentElement.lang || 'pt').slice(0, 2)).toLowerCase();
    if (l === 'pt') return country.namePt;
    if (l === 'en') return country.nameEn || country.namePt;
    const iso2 = country.code;
    if (/^[A-Z]{2}$/.test(iso2) && !['XC', 'XO', 'XS', 'XT'].includes(iso2) && typeof Intl !== 'undefined' && Intl.DisplayNames) {
      try {
        const locale = getUiLocale(l);
        if (!displayNamesCache.has(locale)) {
          displayNamesCache.set(locale, new Intl.DisplayNames([locale], { type: 'region' }));
        }
        const localized = displayNamesCache.get(locale).of(iso2);
        if (localized && localized !== iso2) return localized;
      } catch (_) {
        // Fallback below
      }
    }
    return country.nameEn || country.namePt;
  };

  const searchJurisdictions = (query = '', statusFilter = 'all', lang) => {
    const q = normalizeSearch(query);
    return JURISDICTIONS.filter((j) => {
      if (statusFilter === 'sovereign' && j.status !== 'sovereign') return false;
      if (statusFilter === 'territory' && j.status !== 'territory') return false;
      if (statusFilter === 'restricted') {
        const s = resolveSanctions(j).level;
        if (s !== 'sanctioned' && s !== 'restricted' && s !== 'enhanced') return false;
      }
      if (!q) return true;
      const localizedName = getLocalizedCountryName(j, lang);
      const haystack = [
        j.code,
        j.iso3,
        j.namePt,
        j.nameEn,
        localizedName,
        j.currency,
        j.bloc,
        ...(j.aliases || []),
        ...(j.endonyms || []),
        ...(j.capitals || []),
        ...(j.capitalEndonyms || []),
        ...(j.languages || [])
      ]
        .map(normalizeSearch)
        .join(' ');
      return haystack.includes(q);
    });
  };

  const detectInitialCountry = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlC = (params.get('country') || '').toUpperCase();
      if (urlC && BY_CODE.has(urlC)) return urlC;
      const saved = (window.localStorage.getItem(COUNTRY_STORAGE_KEY) || '').toUpperCase();
      if (saved && BY_CODE.has(saved)) return saved;
    } catch (_) {
      // Ignore storage errors
    }
    return 'BR';
  };

  let activeCountryCode = detectInitialCountry();

  const setActiveCountry = (code, { persist = true, silent = false } = {}) => {
    const upper = String(code || '').toUpperCase();
    if (!BY_CODE.has(upper)) return null;
    activeCountryCode = upper;
    const regime = getRegime(upper);
    if (persist) {
      try {
        window.localStorage.setItem(COUNTRY_STORAGE_KEY, upper);
      } catch (_) {
        // Ignore storage errors
      }
    }
    if (!silent) {
      document.dispatchEvent(
        new CustomEvent('valmont:countrychange', {
          detail: { code: upper, country: regime.country, regime }
        })
      );
    }
    return regime;
  };

  // Trigger non-blocking live FX sync
  if (typeof window !== 'undefined') {
    loadCachedFx();
    setTimeout(() => {
      syncLiveFxRates();
    }, 600);
  }

  window.VALMONT_ENGINE = {
    getAllJurisdictions: () => JURISDICTIONS,
    getJurisdiction: (code) => BY_CODE.get(String(code || activeCountryCode).toUpperCase()) || BY_CODE.get('BR'),
    getActiveCountryCode: () => activeCountryCode,
    getActiveRegime: () => getRegime(activeCountryCode),
    getRegime,
    setActiveCountry,
    searchJurisdictions,
    getLocalizedCountryName,
    getCurrencyMeta,
    getRatePerUSD,
    convertAmount,
    formatMoney,
    formatShortMoney,
    nextBusinessDateISO,
    getUiLocale,
    syncLiveFxRates,
    getFxMeta: () => ({ source: fxSource, updatedAt: fxUpdatedAt })
  };
})();
