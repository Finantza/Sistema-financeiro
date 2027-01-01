/**
 * VALMONT PRIVATE — Extended Tier 1 Country Regulatory Profiles (+23 Major Economies & Financial Hubs)
 * & Institutional Macro/Prudential Metadata (Fiscal Year, Banking Week, Deposit Insurance,
 * Policy Benchmark Rate, and FX/Capital Controls Regime).
 *
 * Combined with core Tier 1 profiles in regimes-engine.js, brings granular Tier 1 coverage
 * to 48 major global economies & wealth-management jurisdictions (>95% global GDP).
 */

(() => {
  'use strict';

  const makeTier1 = (cfg) => cfg;

  const EXTRA_TIER1 = {
    NL: makeTier1({
      centralBank: 'ECB · De Nederlandsche Bank (DNB)',
      securitiesRegulator: 'AFM · ESMA',
      fiu: 'FIU-Nederland',
      privacyLaw: { name: 'GDPR (EU 2016/679) · UAVG (AP)', code: 'GDPR / UAVG', consentModel: 'opt-in' },
      taxReporting: 'Belastingdienst · EU DAC8 · OECD CRS · FATCA',
      aml: { thresholdLocal: 10000, authority: 'DNB / FIU-Nederland (Wwft)', standard: 'Wwft · EU AMLD6 / AMLR', scaProtocol: 'EU PSD2 SCA · iDIN', scaMandatory: true },
      taxId: { label: 'KvK / BTW / BSN', placeholder: 'NL123456789B01 / 8-digit KvK', regex: '^(NL\\d{9}B\\d{2}|\\d{8,9})$', example: 'NL854102941B01' },
      paymentRails: {
        instant: { name: 'iDEAL / SEPA Instant', badge: 'T+0 · 10s ECB', feePct: 0.0014, fixedUSD: 0, settlement: 'T+0 (iDEAL / TIPS)', railCode: 'NL-IDEAL' },
        bankClearing: { name: 'SEPA Credit / Incasso SDD', badge: 'T+1 · Equens', feePct: 0, fixedUSD: 0.35, settlement: 'T+1 (SEPA)', railCode: 'SEPA-NL' },
        card: { name: 'Corporate Card (PSD2 SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.0175, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Dutch IBAN · BIC', f1Label: 'IBAN (Amsterdam)', f1Val: 'NL91 VLMT 0417 1643 00', f2Label: 'BIC / SWIFT', f2Val: 'VLMTNL2AXXX · Zuidas Amsterdam' }
      },
      taxes: { txTaxName: 'BTW Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'JKP / APRC (AFM / CCD2)',
        legalFramework: 'Wft · AFM Max Credit Rate (14% Cap)',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.14,
        facilities: [
          { key: 'lombard', name: 'Effectenkrediet (Private Lombard)', short: 'Lombard NL', channel: 'Euroclear Nederland', rateMonth: 0.0039, marginRatio: 0.65, maxTerm: 60 },
          { key: 'ccd2', name: 'Persoonlijke Lening (BKR / AFM)', short: 'AFM Credit', channel: 'BKR · SEPA', rateMonth: 0.0054, marginRatio: 0.35, maxTerm: 72 },
          { key: 'corporate', name: 'Zakelijk Krediet (EURIBOR+)', short: 'Corporate NL', channel: 'SEPA ISO 20022', rateMonth: 0.0046, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Oversluiten (Refinancing)', short: 'Oversluiten', channel: 'PSD2 Open Banking', rateMonth: 0.0048, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Euronext Amsterdam',
        benchmarkName: 'AEX Index',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'AFM · EU MiFID II',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'Euronext Amsterdam Clearing (0.04%)',
        dividendWhtPct: 0.15,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'ASML.AS', name: 'ASML Holding N.V.', market: 'Euronext AS', currency: 'EUR', price: 692.0, dy: 0.009 },
          { ticker: 'INGA.AS', name: 'ING Groep N.V.', market: 'Euronext AS', currency: 'EUR', price: 15.8, dy: 0.068 },
          { ticker: 'ADYEN.AS', name: 'Adyen N.V.', market: 'Euronext AS', currency: 'EUR', price: 1445.0, dy: 0.0 }
        ]
      }
    }),

    LU: makeTier1({
      centralBank: 'ECB · Banque Centrale du Luxembourg (BCL)',
      securitiesRegulator: 'CSSF (UCITS / AIFM) · ESMA',
      fiu: 'CRF (Cellule de Renseignement Financier)',
      privacyLaw: { name: 'GDPR (EU 2016/679) · CNPD Luxembourg', code: 'GDPR / CNPD', consentModel: 'opt-in' },
      taxReporting: 'ACD · EU DAC8 · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000, authority: 'CSSF / CRF Luxembourg', standard: 'Loi 12 Nov 2004 LBC/FT · EU AMLD6', scaProtocol: 'EU PSD2 SCA · LuxTrust', scaMandatory: true },
      taxId: { label: 'RCSL / TVA / Matricule', placeholder: 'LU12345678 / B123456', regex: '^(LU\\d{8}|[AB]\\d{5,7}|\\d{13})$', example: 'LU29481022' },
      paymentRails: {
        instant: { name: 'SEPA Instant (TIPS)', badge: 'T+0 · 10s ECB', feePct: 0.0014, fixedUSD: 0, settlement: 'T+0 (TIPS)', railCode: 'LU-SEPA-INST' },
        bankClearing: { name: 'SEPA SCT / Clearstream Wire', badge: 'T+1 · BCL', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (TARGET2)', railCode: 'LU-SCT' },
        card: { name: 'Private Corporate Card (SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.0175, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Luxembourg IBAN · BIC', f1Label: 'IBAN (Kirchberg)', f1Val: 'LU28 0019 4006 4475 0000', f2Label: 'BIC / SWIFT', f2Val: 'VLMTLULLXXX · Luxembourg' }
      },
      taxes: { txTaxName: 'TVA Exempt (UCITS/Private Banking)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TAEG (CSSF / EU CCD2)',
        legalFramework: 'CSSF Circulars · EU CCD2 · Law of 1993',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.16,
        facilities: [
          { key: 'lombard', name: 'SOPARFI / UCITS Lombard Facility', short: 'Lombard LU', channel: 'Clearstream Luxembourg', rateMonth: 0.0036, marginRatio: 0.70, maxTerm: 60 },
          { key: 'aifm', name: 'Private Equity Capital Call Line', short: 'Fund Line LU', channel: 'CSSF Custody', rateMonth: 0.0042, marginRatio: 0.65, maxTerm: 48 },
          { key: 'ccd2', name: 'Private Executive Facility', short: 'Exec LU', channel: 'SEPA / LuxTrust', rateMonth: 0.0049, marginRatio: 0.40, maxTerm: 72 },
          { key: 'refi', name: 'Cross-Border Wealth Refinancing', short: 'Refi LU', channel: 'TARGET2 / ISO 20022', rateMonth: 0.0041, marginRatio: 0.40, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Luxembourg Stock Exchange (LuxSE · LGX)',
        benchmarkName: 'LuxX Index',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CSSF · EU MiFID II',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'LuxSE / Clearstream (0.03%)',
        dividendWhtPct: 0.15,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'MT.AS', name: 'ArcelorMittal S.A. (LU)', market: 'LuxSE / Euronext', currency: 'EUR', price: 24.6, dy: 0.019 },
          { ticker: 'SESG.PA', name: 'SES S.A. (Luxembourg)', market: 'LuxSE / Euronext', currency: 'EUR', price: 4.15, dy: 0.11 },
          { ticker: 'SAP.DE', name: 'SAP SE (Eurozone Core)', market: 'Xetra', currency: 'EUR', price: 238.5, dy: 0.011 }
        ]
      }
    }),

    IE: makeTier1({
      centralBank: 'ECB · Central Bank of Ireland (CBI)',
      securitiesRegulator: 'CBI · ESMA',
      fiu: 'FIU Ireland (An Garda Síochána)',
      privacyLaw: { name: 'GDPR (EU 2016/679) · Irish DPC', code: 'GDPR / DPC', consentModel: 'opt-in' },
      taxReporting: 'Revenue · EU DAC8 · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000, authority: 'CBI / FIU Ireland', standard: 'Criminal Justice (ML & TF) Act · AMLD6', scaProtocol: 'EU PSD2 SCA', scaMandatory: true },
      taxId: { label: 'PPSN / CRO / Irish VAT', placeholder: 'IE1234567T / 6-digit CRO', regex: '^(IE\\d{7}[A-Z]{1,2}|\\d{6,7}[A-Z]{0,2})$', example: 'IE8410294T' },
      paymentRails: {
        instant: { name: 'SEPA Instant (SCT Inst)', badge: 'T+0 · 10s ECB', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (TIPS)', railCode: 'IE-SEPA-INST' },
        bankClearing: { name: 'SEPA Credit / Direct Debit', badge: 'T+1 · BPFI', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (SEPA)', railCode: 'IE-SEPA' },
        card: { name: 'Corporate Card (PSD2 SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Irish IBAN · BIC', f1Label: 'IBAN (IFSC Dublin)', f1Val: 'IE29 VLMT 9311 5212 3456 78', f2Label: 'BIC / SWIFT', f2Val: 'VLMTIE2DXXX · IFSC Dublin' }
      },
      taxes: { txTaxName: 'VAT Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (CBI Consumer Protection Code)',
        legalFramework: 'CBI CPC · EU CCD2 · Central Credit Register',
        maxDtiRatio: 0.38,
        usuryCapAnnualPct: 0.23,
        facilities: [
          { key: 'lombard', name: 'ICAV / UCITS Lombard Facility', short: 'Lombard IE', channel: 'Euroclear Bank Custody', rateMonth: 0.0039, marginRatio: 0.65, maxTerm: 60 },
          { key: 'ccd2', name: 'CBI Regulated Executive Loan', short: 'CBI Credit', channel: 'Central Credit Register', rateMonth: 0.0058, marginRatio: 0.38, maxTerm: 60 },
          { key: 'corporate', name: 'IFSC Treasury Working Capital', short: 'IFSC Line', channel: 'SEPA / TARGET2', rateMonth: 0.0048, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Refinancing & Switching', short: 'Refi IE', channel: 'PSD2 Open Banking', rateMonth: 0.0051, marginRatio: 0.38, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Euronext Dublin (ISE)',
        benchmarkName: 'ISEQ Overall',
        riskFreeName: '€STR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'CBI · EU MiFID II',
        exchangeFeePct: 0.01,
        exchangeFeeLabel: 'Irish Stamp Duty (1.00%)',
        dividendWhtPct: 0.25,
        capitalGainsTaxPct: 0.33,
        hasJcp: false,
        localStocks: [
          { ticker: 'RYA.IR', name: 'Ryanair Holdings plc', market: 'Euronext IE', currency: 'EUR', price: 19.4, dy: 0.021 },
          { ticker: 'A5G.IR', name: 'AIB Group plc', market: 'Euronext IE', currency: 'EUR', price: 5.55, dy: 0.055 },
          { ticker: 'KRZ.IR', name: 'Kerry Group plc', market: 'Euronext IE', currency: 'EUR', price: 93.2, dy: 0.013 }
        ]
      }
    }),

    SE: makeTier1({
      centralBank: 'Sveriges Riksbank',
      securitiesRegulator: 'Finansinspektionen (FI) · ESMA',
      fiu: 'Finanspolisen (Swedish FIU)',
      privacyLaw: { name: 'GDPR (EU 2016/679) · IMY Sweden', code: 'GDPR / IMY', consentModel: 'opt-in' },
      taxReporting: 'Skatteverket · EU DAC8 · OECD CRS · FATCA',
      aml: { thresholdLocal: 100000, authority: 'Finansinspektionen / Finanspolisen', standard: 'Penningtvättslagen · EU AMLD6', scaProtocol: 'Swedish BankID (PSD2 SCA)', scaMandatory: true },
      taxId: { label: 'Organisationsnummer / Personnummer', placeholder: '556123-4567 / SE556123456701', regex: '^(SE\\d{12}|\\d{6,8}-?\\d{4})$', example: '559184-1029' },
      paymentRails: {
        instant: { name: 'Swish / RIX-INST (SEK)', badge: 'T+0 · 24/7 Riksbank', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (RIX-INST)', railCode: 'SE-SWISH' },
        bankClearing: { name: 'Bankgirot / Autogiro', badge: 'T+1 · Bankgirot', feePct: 0, fixedUSD: 0.35, settlement: 'T+1 (Bankgirot)', railCode: 'SE-BG' },
        card: { name: 'Corporate Card (BankID SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Swedish IBAN · Bankgiro · BIC', f1Label: 'IBAN (Stockholm)', f1Val: 'SE45 5000 0000 0583 9825 7466', f2Label: 'Bankgiro / SWIFT', f2Val: 'BG 5841-0294 · VLMTSESSXXX' }
      },
      taxes: { txTaxName: 'Moms Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effektiv Ränta (FI / Konsumentkreditlagen)',
        legalFramework: 'Konsumentkreditlagen (Ref + 20% Cap) · FI',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.23,
        facilities: [
          { key: 'lombard', name: 'Värdepapperskredit (Lombard SEK)', short: 'Lombard SE', channel: 'Euroclear Sweden', rateMonth: 0.0038, marginRatio: 0.65, maxTerm: 60 },
          { key: 'consumer', name: 'Regulated Executive Credit (UC/FI)', short: 'FI Credit', channel: 'BankID · UC Clearing', rateMonth: 0.0054, marginRatio: 0.35, maxTerm: 72 },
          { key: 'corporate', name: 'Nordic Corporate STIBOR+ Line', short: 'STIBOR+ SE', channel: 'RIX / Bankgirot', rateMonth: 0.0046, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Samlingslån (Refinancing)', short: 'Refi SE', channel: 'PSD2 Open Banking', rateMonth: 0.0048, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Nasdaq Stockholm',
        benchmarkName: 'OMXS30',
        riskFreeName: 'SWESTR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FI · EU MiFID II',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'Nasdaq Nordic Clearing (0.03%)',
        dividendWhtPct: 0.30,
        capitalGainsTaxPct: 0.30,
        hasJcp: false,
        localStocks: [
          { ticker: 'INVE-B.ST', name: 'Investor AB (Class B)', market: 'Nasdaq ST', currency: 'SEK', price: 304.5, dy: 0.017 },
          { ticker: 'ATCO-A.ST', name: 'Atlas Copco AB', market: 'Nasdaq ST', currency: 'SEK', price: 184.2, dy: 0.016 },
          { ticker: 'VOLV-B.ST', name: 'AB Volvo (Class B)', market: 'Nasdaq ST', currency: 'SEK', price: 282.0, dy: 0.062 }
        ]
      }
    }),

    NO: makeTier1({
      centralBank: 'Norges Bank',
      securitiesRegulator: 'Finanstilsynet Norway',
      fiu: 'ØKOKRIM (Norwegian FIU)',
      privacyLaw: { name: 'GDPR (EEA) · Datatilsynet', code: 'EEA GDPR', consentModel: 'opt-in' },
      taxReporting: 'Skatteetaten · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 100000, authority: 'Finanstilsynet / ØKOKRIM', standard: 'Hvitvaskingsloven · EEA AMLD6', scaProtocol: 'Norwegian BankID (PSD2 SCA)', scaMandatory: true },
      taxId: { label: 'Organisasjonsnummer / Fødselsnummer', placeholder: 'NO987654321MVA / 9-digit Org.nr', regex: '^(NO)?\\d{9}(MVA)?$|^\\d{11}$', example: '984102945' },
      paymentRails: {
        instant: { name: 'Straksbetaling / Vipps (NOK)', badge: 'T+0 · 24/7 Norges Bank', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (NICS Real)', railCode: 'NO-NICS' },
        bankClearing: { name: 'AvtaleGiro / KID Clearing', badge: 'T+1 · Bits', feePct: 0, fixedUSD: 0.35, settlement: 'T+1 (NICS)', railCode: 'NO-KID' },
        card: { name: 'BankAxept / Corporate Card', badge: 'BankID 3DS2 · PCI 4.0', feePct: 0.017, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Norwegian IBAN · KID · BIC', f1Label: 'IBAN (Oslo)', f1Val: 'NO93 8601 1117 947', f2Label: 'BIC / SWIFT', f2Val: 'VLMTNOKKXXX · Aker Brygge Oslo' }
      },
      taxes: { txTaxName: 'MVA Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effektiv Rente (Utlånsforskriften)',
        legalFramework: 'Finansavtaleloven · Utlånsforskriften (5x Income)',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.24,
        facilities: [
          { key: 'lombard', name: 'Verdipapirbelåning (Lombard NOK)', short: 'Lombard NO', channel: 'Euronext VPS Custody', rateMonth: 0.0044, marginRatio: 0.65, maxTerm: 60 },
          { key: 'consumer', name: 'Utlånsforskriften Credit Line', short: 'NO Credit', channel: 'Gjeldsregisteret · BankID', rateMonth: 0.0062, marginRatio: 0.35, maxTerm: 60 },
          { key: 'corporate', name: 'NIBOR+ Corporate Facility', short: 'NIBOR+ NO', channel: 'NICS / Norges Bank', rateMonth: 0.0051, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Refinansiering (Portability)', short: 'Refi NO', channel: 'PSD2 Open Banking', rateMonth: 0.0054, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Oslo Børs (Euronext)',
        benchmarkName: 'OBX Index',
        riskFreeName: 'NOWA',
        settlementCycle: 'T+2',
        suitabilityNorm: 'Finanstilsynet · MiFID II (EEA)',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'Oslo Børs / VPS Clearing (0.03%)',
        dividendWhtPct: 0.25,
        capitalGainsTaxPct: 0.3784,
        hasJcp: false,
        localStocks: [
          { ticker: 'EQNR.OL', name: 'Equinor ASA', market: 'Oslo Børs', currency: 'NOK', price: 274.5, dy: 0.088 },
          { ticker: 'DNB.OL', name: 'DNB Bank ASA', market: 'Oslo Børs', currency: 'NOK', price: 229.0, dy: 0.071 },
          { ticker: 'NHY.OL', name: 'Norsk Hydro ASA', market: 'Oslo Børs', currency: 'NOK', price: 66.8, dy: 0.038 }
        ]
      }
    }),

    DK: makeTier1({
      centralBank: 'Danmarks Nationalbank',
      securitiesRegulator: 'Finanstilsynet Denmark (DFSA) · ESMA',
      fiu: 'Hvidvasksekretariatet (FIU DK)',
      privacyLaw: { name: 'GDPR (EU 2016/679) · Datatilsynet', code: 'GDPR / DK', consentModel: 'opt-in' },
      taxReporting: 'Skattestyrelsen · EU DAC8 · OECD CRS · FATCA',
      aml: { thresholdLocal: 75000, authority: 'Finanstilsynet / Hvidvasksekretariatet', standard: 'Hvidvaskloven · EU AMLD6', scaProtocol: 'MitID (PSD2 SCA)', scaMandatory: true },
      taxId: { label: 'CVR / CPR Number', placeholder: 'DK12345678 / 8-digit CVR', regex: '^(DK)?\\d{8}$|^\\d{6}-?\\d{4}$', example: 'DK38410294' },
      paymentRails: {
        instant: { name: 'Straksclearing / MobilePay (DKK)', badge: 'T+0 · 24/7 Nationalbank', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (Straksclearing)', railCode: 'DK-STRAKS' },
        bankClearing: { name: 'Betalingsservice / Intradag', badge: 'T+1 · Mastercard Payment', feePct: 0, fixedUSD: 0.35, settlement: 'T+1 (Sumclearing)', railCode: 'DK-BS' },
        card: { name: 'Dankort / Corporate Card (MitID)', badge: '3DS2 · PCI 4.0', feePct: 0.017, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Danish IBAN · Reg.nr · BIC', f1Label: 'IBAN (Copenhagen)', f1Val: 'DK50 0040 0440 1162 43', f2Label: 'BIC / SWIFT', f2Val: 'VLMTDKKKXXX · Copenhagen' }
      },
      taxes: { txTaxName: 'Moms Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'ÅOP (Max 25% Statutory Cap · DFSA)',
        legalFramework: 'Kreditaftaleloven (ÅOP Cap 25%) · EU CCD2',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.25,
        facilities: [
          { key: 'lombard', name: 'Værdipapirkredit (Lombard DKK)', short: 'Lombard DK', channel: 'Euronext Securities CPH', rateMonth: 0.0038, marginRatio: 0.65, maxTerm: 60 },
          { key: 'ccd2', name: 'Regulated ÅOP Credit (MitID)', short: 'ÅOP Credit', channel: 'RKI · MitID', rateMonth: 0.0054, marginRatio: 0.35, maxTerm: 72 },
          { key: 'corporate', name: 'CIBOR+ Corporate Facility', short: 'CIBOR+ DK', channel: 'Kronos2 / Nationalbank', rateMonth: 0.0044, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Samlelån (Refinancing)', short: 'Refi DK', channel: 'PSD2 Open Banking', rateMonth: 0.0047, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Nasdaq Copenhagen',
        benchmarkName: 'OMXC25',
        riskFreeName: 'DESTR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'DFSA · EU MiFID II',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'Nasdaq Copenhagen Clearing (0.03%)',
        dividendWhtPct: 0.27,
        capitalGainsTaxPct: 0.27,
        hasJcp: false,
        localStocks: [
          { ticker: 'NOVO-B.CO', name: 'Novo Nordisk A/S', market: 'Nasdaq CPH', currency: 'DKK', price: 762.0, dy: 0.013 },
          { ticker: 'DSV.CO', name: 'DSV A/S', market: 'Nasdaq CPH', currency: 'DKK', price: 1495.0, dy: 0.005 },
          { ticker: 'DANSKE.CO', name: 'Danske Bank A/S', market: 'Nasdaq CPH', currency: 'DKK', price: 211.5, dy: 0.072 }
        ]
      }
    }),

    PL: makeTier1({
      centralBank: 'Narodowy Bank Polski (NBP)',
      securitiesRegulator: 'KNF (Komisja Nadzoru Finansowego) · ESMA',
      fiu: 'GIIF (General Inspector of Financial Information)',
      privacyLaw: { name: 'RODO / GDPR (EU 2016/679) · UODO', code: 'RODO / GDPR', consentModel: 'opt-in' },
      taxReporting: 'KAS · EU DAC8 · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 45000, authority: 'KNF / GIIF', standard: 'Ustawa AML/CFT · EU AMLD6', scaProtocol: 'EU PSD2 SCA · BLIK 2FA', scaMandatory: true },
      taxId: { label: 'NIP / REGON / PESEL', placeholder: 'PL1234567890 / 10-digit NIP', regex: '^(PL)?\\d{10}$|^\\d{11}$', example: 'PL5252841029' },
      paymentRails: {
        instant: { name: 'BLIK / Express Elixir (PLN)', badge: 'T+0 · 24/7 KIR/NBP', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (Express Elixir)', railCode: 'PL-ELIXIR' },
        bankClearing: { name: 'Elixir / SORBNET2 Wire', badge: 'T+0/T+1 · NBP', feePct: 0, fixedUSD: 0.30, settlement: 'T+0 (SORBNET2)', railCode: 'PL-SORBNET' },
        card: { name: 'Corporate Card (PSD2 SCA)', badge: '3DS2 · PCI 4.0', feePct: 0.0185, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Polish IBAN (NRB 26 digits) · BIC', f1Label: 'IBAN (Warsaw)', f1Val: 'PL61 1090 1014 0000 0712 1981 2874', f2Label: 'BIC / SWIFT', f2Val: 'VLMTPLPWXXX · Warsaw' }
      },
      taxes: { txTaxName: 'VAT Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'PCC Exempt (Bank Credit 0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'RRSO (Max Interest Cap Civil Code Art. 359)',
        legalFramework: 'Ustawa o Kredycie Konsumenckim · KNF Rekomendacja T',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.185,
        facilities: [
          { key: 'lombard', name: 'Kredyt Lombardowy (GPW Custody)', short: 'Lombard PL', channel: 'KDPW Custody LTV', rateMonth: 0.0062, marginRatio: 0.60, maxTerm: 60 },
          { key: 'consumer', name: 'Kredyt Gotówkowy (RRSO Cap)', short: 'RRSO Credit', channel: 'BIK · Elixir', rateMonth: 0.0085, marginRatio: 0.40, maxTerm: 72 },
          { key: 'corporate', name: 'WIBOR/WIRON+ Corporate Line', short: 'WIRON+ PL', channel: 'SORBNET2', rateMonth: 0.0068, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Kredyt Konsolidacyjny', short: 'Consolidation PL', channel: 'PSD2 Open Banking', rateMonth: 0.0074, marginRatio: 0.40, maxTerm: 84 }
        ]
      },
      equities: {
        exchange: 'Warsaw Stock Exchange (GPW)',
        benchmarkName: 'WIG20',
        riskFreeName: 'WIRON / POLSTR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'KNF · EU MiFID II',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'GPW / KDPW Clearing (0.04%)',
        dividendWhtPct: 0.19,
        capitalGainsTaxPct: 0.19,
        hasJcp: false,
        localStocks: [
          { ticker: 'PKO.WA', name: 'PKO Bank Polski S.A.', market: 'GPW', currency: 'PLN', price: 61.8, dy: 0.058 },
          { ticker: 'PKN.WA', name: 'ORLEN S.A.', market: 'GPW', currency: 'PLN', price: 54.4, dy: 0.074 },
          { ticker: 'CDR.WA', name: 'CD PROJEKT S.A.', market: 'GPW', currency: 'PLN', price: 174.0, dy: 0.006 }
        ]
      }
    }),

    TR: makeTier1({
      centralBank: 'Central Bank of the Republic of Türkiye (CBRT / TCMB)',
      securitiesRegulator: 'CMB (SPK) · BRSA (BDDK)',
      fiu: 'MASAK (Financial Crimes Investigation Board)',
      privacyLaw: { name: 'KVKK (Law No. 6698)', code: 'KVKK', consentModel: 'opt-in' },
      taxReporting: 'GİB · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 185000, authority: 'MASAK / BDDK', standard: 'Law No. 5549 · FATF', scaProtocol: 'BDDK 3DS2 · Mobile Biometric 2FA', scaMandatory: true },
      taxId: { label: 'VKN (Tax No.) / TCKN', placeholder: '10-digit VKN / 11-digit TCKN', regex: '^\\d{10,11}$', example: '8410294510' },
      paymentRails: {
        instant: { name: 'FAST Instant Payments (TRY)', badge: 'T+0 · 24/7 TCMB', feePct: 0.002, fixedUSD: 0, settlement: 'T+0 (TCMB FAST)', railCode: 'TR-FAST' },
        bankClearing: { name: 'EFT / HAVALE Clearing', badge: 'T+0 · TCMB', feePct: 0, fixedUSD: 0.35, settlement: 'T+0 (TCMB EFT)', railCode: 'TR-EFT' },
        card: { name: 'TROY / Corporate Card (Taksit)', badge: 'Up to 12x · PCI 4.0', feePct: 0.025, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Turkish IBAN (TR26) · KOLAS', f1Label: 'IBAN (Istanbul)', f1Val: 'TR33 0006 1005 1978 6457 8413 26', f2Label: 'BIC / SWIFT', f2Val: 'VLMTTRISXXX · Levent Istanbul' }
      },
      taxes: { txTaxName: 'BSMV Banking Tax (5% on fee · 0.2% FX)', domesticTxTaxPct: 0.001, crossBorderTaxPct: 0.002, creditTaxName: 'KKDF (15%) + BSMV (15% on interest)', creditFixedPct: 0.008, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Yıllık Maliyet Oranı (BDDK)',
        legalFramework: 'BDDK Maturity Caps · Consumer Protection Law 6502',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.65,
        facilities: [
          { key: 'lombard', name: 'BIST Securities Lombard Credit', short: 'Lombard TR', channel: 'MKK Custody LTV', rateMonth: 0.028, marginRatio: 0.55, maxTerm: 36 },
          { key: 'participation', name: 'Participation Finance (Murabaha TR)', short: 'Katılım TR', channel: 'TKBB Sharia Board', rateMonth: 0.031, marginRatio: 0.40, maxTerm: 36, sharia: true },
          { key: 'corporate', name: 'TLREF+ Corporate Treasury Line', short: 'TLREF+ TR', channel: 'TCMB EFT / FAST', rateMonth: 0.034, marginRatio: 0.45, maxTerm: 36 },
          { key: 'refi', name: 'Debt Restructuring (BDDK)', short: 'Refi TR', channel: 'KKB Findeks', rateMonth: 0.032, marginRatio: 0.40, maxTerm: 48 }
        ]
      },
      equities: {
        exchange: 'Borsa Istanbul (BIST)',
        benchmarkName: 'BIST 100',
        riskFreeName: 'TLREF',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SPK (CMB) Appropriateness & Suitability',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'BIST / Takasbank (0.05%)',
        dividendWhtPct: 0.15,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'THYAO.IS', name: 'Türk Hava Yolları (Turkish Airlines)', market: 'BIST', currency: 'TRY', price: 298.0, dy: 0.0 },
          { ticker: 'GARAN.IS', name: 'Garanti BBVA', market: 'BIST', currency: 'TRY', price: 124.5, dy: 0.028 },
          { ticker: 'KCHOL.IS', name: 'Koç Holding A.Ş.', market: 'BIST', currency: 'TRY', price: 192.0, dy: 0.042 }
        ]
      }
    }),

    IL: makeTier1({
      centralBank: 'Bank of Israel (BoI / בנק ישראל)',
      securitiesRegulator: 'ISA (Israel Securities Authority)',
      fiu: 'IMPA (Israel Money Laundering Prohibition Authority)',
      privacyLaw: { name: 'Protection of Privacy Law (Amendment 13)', code: 'IL PPL', consentModel: 'opt-in' },
      taxReporting: 'ITA · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 50000, authority: 'IMPA / Bank of Israel', standard: 'PMLL 2000 · FATF', scaProtocol: 'BoI Strong 2FA · EMV 3DS2', scaMandatory: true },
      taxId: { label: 'HP (Company No.) / Teudat Zehut', placeholder: '51-1234567 (9 digits)', regex: '^\\d{2}-?\\d{7}$|^\\d{9}$', example: '514841029' },
      paymentRails: {
        instant: { name: 'Zahav RTGS / Faster Payments (ILS)', badge: 'T+0 · Bank of Israel', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (Zahav / Masav)', railCode: 'IL-ZAHAV' },
        bankClearing: { name: 'Masav Clearing / Direct Debit', badge: 'T+1 · Masav', feePct: 0, fixedUSD: 0.40, settlement: 'T+1 (Masav)', railCode: 'IL-MASAV' },
        card: { name: 'Corporate Card (Tashlumim)', badge: 'Up to 12x · PCI 4.0', feePct: 0.02, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Israeli IBAN (IL23) · Branch · Account', f1Label: 'IBAN (Tel Aviv)', f1Val: 'IL62 0108 0000 0009 9999 999', f2Label: 'BIC / SWIFT', f2Val: 'VLMTILITXXX · Rothschild Tel Aviv' }
      },
      taxes: { txTaxName: 'VAT Exempt (Financial Margin)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effective Annual Rate (Fair Credit Law)',
        legalFramework: 'Fair Credit Law (BoI + 15% Cap)',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.195,
        facilities: [
          { key: 'lombard', name: 'TASE Securities Lombard Line', short: 'Lombard IL', channel: 'TASECH Custody LTV', rateMonth: 0.0048, marginRatio: 0.65, maxTerm: 60 },
          { key: 'fair', name: 'Fair Credit Regulated Facility', short: 'Fair Credit IL', channel: 'BoI Credit Data Registry', rateMonth: 0.0064, marginRatio: 0.40, maxTerm: 60 },
          { key: 'corporate', name: 'Prime+ Tech & Corporate Line', short: 'Prime+ IL', channel: 'Zahav RTGS', rateMonth: 0.0052, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Open Banking Refinancing', short: 'Refi IL', channel: 'BoI Open Banking', rateMonth: 0.0055, marginRatio: 0.40, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Tel Aviv Stock Exchange (TASE)',
        benchmarkName: 'TA-35',
        riskFreeName: 'SHIBOR / BoI Rate',
        settlementCycle: 'T+1',
        suitabilityNorm: 'ISA Investment Advice Law',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'TASE Clearing (0.05%)',
        dividendWhtPct: 0.25,
        capitalGainsTaxPct: 0.25,
        hasJcp: false,
        localStocks: [
          { ticker: 'LUMI.TA', name: 'Bank Leumi le-Israel', market: 'TASE', currency: 'ILS', price: 42.8, dy: 0.048 },
          { ticker: 'POLI.TA', name: 'Bank Hapoalim B.M.', market: 'TASE', currency: 'ILS', price: 41.2, dy: 0.046 },
          { ticker: 'NICE.TA', name: 'NICE Ltd.', market: 'TASE', currency: 'ILS', price: 668.0, dy: 0.0 }
        ]
      }
    }),

    TW: makeTier1({
      centralBank: 'Central Bank of the Republic of China (CBC)',
      securitiesRegulator: 'FSC (Financial Supervisory Commission)',
      fiu: 'MJIB AML Division (AMLD)',
      privacyLaw: { name: 'PDPA Taiwan (Personal Data Protection Act)', code: 'TW PDPA', consentModel: 'opt-in' },
      taxReporting: 'MOF · OECD CRS (Bilateral) · FATCA Model 2',
      aml: { thresholdLocal: 500000, authority: 'FSC / MJIB AMLD', standard: 'Money Laundering Control Act · APG', scaProtocol: 'FSC 2FA · FIDO Biometric', scaMandatory: true },
      taxId: { label: 'UBN (統一編號) / National ID', placeholder: '8-digit UBN / A123456789', regex: '^(\\d{8}|[A-Z][12]\\d{8})$', example: '84102945' },
      paymentRails: {
        instant: { name: 'FISC Instant / TWQR (TWD)', badge: 'T+0 · 24/7 FISC', feePct: 0.0014, fixedUSD: 0, settlement: 'T+0 (FISC)', railCode: 'TW-FISC' },
        bankClearing: { name: 'CBC-CIFS / TCH ACH', badge: 'T+0 · CBC', feePct: 0, fixedUSD: 0.40, settlement: 'T+0 (CBC-CIFS)', railCode: 'TW-CIFS' },
        card: { name: 'Corporate Card (3DS2)', badge: 'Up to 12x · PCI 4.0', feePct: 0.02, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'FISC Bank Code · Account · SWIFT', f1Label: 'Bank Code / Account (Taipei)', f1Val: '004 · Acct 0841-0294-1088', f2Label: 'BIC / SWIFT', f2Val: 'VLMTTWTPXXX · Xinyi Taipei' }
      },
      taxes: { txTaxName: 'Financial Business Tax (5% on bank rev)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (Civil Code Art. 205 — 16% Cap)',
        legalFramework: 'Civil Code 16% Cap · FSC DBR 22x',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.16,
        facilities: [
          { key: 'lombard', name: 'TWSE Securities Pledge (股票質借)', short: 'Pledge TW', channel: 'TDCC Custody LTV', rateMonth: 0.0024, marginRatio: 0.60, maxTerm: 48 },
          { key: 'dbr', name: 'FSC DBR-22x Executive Facility', short: 'DBR Credit', channel: 'JCIC Credit Bureau', rateMonth: 0.0038, marginRatio: 0.40, maxTerm: 60 },
          { key: 'corporate', name: 'TAIBOR+ Corporate Credit', short: 'TAIBOR+ TW', channel: 'CBC-CIFS', rateMonth: 0.0029, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Refinancing & Consolidation', short: 'Refi TW', channel: 'FISC Open Banking', rateMonth: 0.0032, marginRatio: 0.40, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Taiwan Stock Exchange (TWSE)',
        benchmarkName: 'TAIEX',
        riskFreeName: 'TAIBOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FSC KYC / KYP Suitability',
        exchangeFeePct: 0.003,
        exchangeFeeLabel: 'Taiwan Securities Transaction Tax (0.30% sell)',
        dividendWhtPct: 0.21,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: '2330.TW', name: 'TSMC (Taiwan Semiconductor)', market: 'TWSE', currency: 'TWD', price: 1065.0, dy: 0.015 },
          { ticker: '2317.TW', name: 'Hon Hai Precision (Foxconn)', market: 'TWSE', currency: 'TWD', price: 192.0, dy: 0.028 },
          { ticker: '2454.TW', name: 'MediaTek Inc.', market: 'TWSE', currency: 'TWD', price: 1380.0, dy: 0.041 }
        ]
      }
    }),

    ID: makeTier1({
      centralBank: 'Bank Indonesia (BI)',
      securitiesRegulator: 'OJK (Otoritas Jasa Keuangan)',
      fiu: 'PPATK (INTRAC)',
      privacyLaw: { name: 'UU PDP (Law No. 27/2022)', code: 'UU PDP ID', consentModel: 'opt-in' },
      taxReporting: 'DJP · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 500000000, authority: 'PPATK / OJK', standard: 'Law No. 8/2010 APU-PPT · FATF', scaProtocol: 'BI-FAST / SNAP OJK 2FA', scaMandatory: true },
      taxId: { label: 'NPWP / NIK (DJP)', placeholder: '16-digit NPWP / NIK', regex: '^(\\d{15,16}|\\d{2}\\.\\d{3}\\.\\d{3}\\.\\d-\\d{3}\\.\\d{3})$', example: '0184102945100000' },
      paymentRails: {
        instant: { name: 'BI-FAST / QRIS Instant (IDR)', badge: 'T+0 · 24/7 BI', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (BI-FAST)', railCode: 'ID-BIFAST' },
        bankClearing: { name: 'BI-RTGS / SKNBI Clearing', badge: 'T+0 · BI', feePct: 0, fixedUSD: 0.35, settlement: 'T+0 (BI-RTGS)', railCode: 'ID-RTGS' },
        card: { name: 'GPN / Corporate Card (3DS2)', badge: 'Up to 12x · PCI 4.0', feePct: 0.022, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'BI-FAST Proxy · Account · SWIFT', f1Label: 'Account (Jakarta SCBD)', f1Val: 'Bank 014 · Acct 8410-2945-10', f2Label: 'BIC / SWIFT', f2Val: 'VLMTIDJAXXX · Jakarta' }
      },
      taxes: { txTaxName: 'PPN (11% on Fee · Financial Margin Exempt)', domesticTxTaxPct: 0.0003, crossBorderTaxPct: 0.001, creditTaxName: 'Bea Meterai (Rp 10,000)', creditFixedPct: 0.0001, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effective APR / Sharia Margin (OJK)',
        legalFramework: 'OJK POJK Consumer Protection · DSN-MUI Sharia',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.36,
        shariaDefault: true,
        facilities: [
          { key: 'murabaha', name: 'Pembiayaan Murabahah (DSN-MUI Sharia)', short: 'Murabaha ID', channel: 'OJK Syariah · SLIK', rateMonth: 0.0075, marginRatio: 0.40, maxTerm: 60, sharia: true },
          { key: 'lombard', name: 'IDX Securities Collateral Line', short: 'Lombard ID', channel: 'KSEI Custody LTV', rateMonth: 0.0072, marginRatio: 0.55, maxTerm: 48 },
          { key: 'corporate', name: 'IndONIA+ Corporate Facility', short: 'Corporate ID', channel: 'BI-RTGS', rateMonth: 0.0082, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Take Over / Refinancing', short: 'Take Over ID', channel: 'BI-FAST / SLIK', rateMonth: 0.0078, marginRatio: 0.40, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Indonesia Stock Exchange (IDX / BEI)',
        benchmarkName: 'IDX Composite (IHSG)',
        riskFreeName: 'IndONIA',
        settlementCycle: 'T+2',
        suitabilityNorm: 'OJK Capital Market Suitability',
        exchangeFeePct: 0.001,
        exchangeFeeLabel: 'IDX Final Sell Tax (0.10%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0.001,
        hasJcp: false,
        localStocks: [
          { ticker: 'BBCA.JK', name: 'Bank Central Asia Tbk', market: 'IDX', currency: 'IDR', price: 10150, dy: 0.027 },
          { ticker: 'BBRI.JK', name: 'Bank Rakyat Indonesia Tbk', market: 'IDX', currency: 'IDR', price: 4480, dy: 0.071 },
          { ticker: 'TLKM.JK', name: 'Telkom Indonesia Tbk', market: 'IDX', currency: 'IDR', price: 2760, dy: 0.064 }
        ]
      }
    }),

    MY: makeTier1({
      centralBank: 'Bank Negara Malaysia (BNM)',
      securitiesRegulator: 'Securities Commission Malaysia (SC)',
      fiu: 'FIED (Bank Negara Malaysia)',
      privacyLaw: { name: 'PDPA Malaysia (Amendment 2024)', code: 'MY PDPA', consentModel: 'opt-in' },
      taxReporting: 'LHDN · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 25000, authority: 'BNM / FIED (AMLA)', standard: 'AMLA 2001 · BNM Policy Doc', scaProtocol: 'BNM Kill-Switch & App 2FA', scaMandatory: true },
      taxId: { label: 'LHDN TIN / SSM Reg / MyKad', placeholder: 'C1234567890 / 12-digit SSM/MyKad', regex: '^([A-Z]{1,2}\\d{8,11}|\\d{12})$', example: 'C2841029450' },
      paymentRails: {
        instant: { name: 'DuitNow / RPP Instant (MYR)', badge: 'T+0 · 24/7 PayNet', feePct: 0.0014, fixedUSD: 0, settlement: 'T+0 (PayNet RPP)', railCode: 'MY-DUITNOW' },
        bankClearing: { name: 'RENTAS / IBG Direct Debit', badge: 'T+0 · BNM', feePct: 0, fixedUSD: 0.30, settlement: 'T+0 (RENTAS)', railCode: 'MY-RENTAS' },
        card: { name: 'MyDebit / Corporate Card', badge: '3DS2 · PCI 4.0', feePct: 0.019, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'DuitNow ID · Account · SWIFT', f1Label: 'DuitNow / Account (KLCC)', f1Val: 'BRN 201901084102 · Acct 5140-8410-2945', f2Label: 'BIC / SWIFT', f2Val: 'VLMTMYKLXXX · Kuala Lumpur' }
      },
      taxes: { txTaxName: 'SST Exempt (Core Banking)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Stamp Duty (0.50% Facility)', creditFixedPct: 0.005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effective Profit Rate / APR (BNM SAC)',
        legalFramework: 'BNM Responsible Financing · IFSA 2013 (Sharia SAC)',
        maxDtiRatio: 0.50,
        usuryCapAnnualPct: 0.18,
        shariaDefault: true,
        facilities: [
          { key: 'murabaha', name: 'Tawarruq / Commodity Murabahah (BNM SAC)', short: 'Murabaha MY', channel: 'BNM Sharia Advisory', rateMonth: 0.0042, marginRatio: 0.50, maxTerm: 84, sharia: true },
          { key: 'lombard', name: 'Sharia-Compliant Share Margin (Lombard)', short: 'Share LTV MY', channel: 'Bursa Depository', rateMonth: 0.0045, marginRatio: 0.60, maxTerm: 60, sharia: true },
          { key: 'corporate', name: 'MYOR+ Corporate Financing', short: 'MYOR+ MY', channel: 'RENTAS / CCRIS', rateMonth: 0.0048, marginRatio: 0.50, maxTerm: 60 },
          { key: 'refi', name: 'BNM Balance Refinancing', short: 'Refi MY', channel: 'CCRIS / DuitNow', rateMonth: 0.0044, marginRatio: 0.50, maxTerm: 84 }
        ]
      },
      equities: {
        exchange: 'Bursa Malaysia',
        benchmarkName: 'FTSE Bursa KLCI',
        riskFreeName: 'MYOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SC CMSA · Sharia-Compliant List',
        exchangeFeePct: 0.0015,
        exchangeFeeLabel: 'Malaysia Stamp Duty + Clearing (0.15%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: '1155.KL', name: 'Maybank (Malayan Banking)', market: 'Bursa MY', currency: 'MYR', price: 10.35, dy: 0.058 },
          { ticker: '1295.KL', name: 'Public Bank Berhad', market: 'Bursa MY', currency: 'MYR', price: 4.52, dy: 0.044 },
          { ticker: '5347.KL', name: 'Tenaga Nasional (Sharia)', market: 'Bursa MY', currency: 'MYR', price: 14.1, dy: 0.033 }
        ]
      }
    }),

    TH: makeTier1({
      centralBank: 'Bank of Thailand (BOT)',
      securitiesRegulator: 'SEC Thailand',
      fiu: 'AMLO (Anti-Money Laundering Office)',
      privacyLaw: { name: 'PDPA Thailand (B.E. 2562)', code: 'TH PDPA', consentModel: 'opt-in' },
      taxReporting: 'RD · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 2000000, authority: 'AMLO / BOT', standard: 'AMLA B.E. 2542 · APG', scaProtocol: 'BOT Biometric Face Scan (>50k THB)', scaMandatory: true },
      taxId: { label: 'Thai Tax ID (13 digits)', placeholder: '0105560123456 (13 digits)', regex: '^\\d{13}$', example: '0105564841029' },
      paymentRails: {
        instant: { name: 'PromptPay Instant (THB)', badge: 'T+0 · 24/7 BOT', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (ITMX PromptPay)', railCode: 'TH-PROMPTPAY' },
        bankClearing: { name: 'BAHTNET / SMART Clearing', badge: 'T+0 · BOT', feePct: 0, fixedUSD: 0.30, settlement: 'T+0 (BAHTNET)', railCode: 'TH-BAHTNET' },
        card: { name: 'Corporate Card (3DS2)', badge: 'Up to 10x · PCI 4.0', feePct: 0.021, fixedUSD: 0, settlement: 'T+2', maxInstallments: 10, requires3ds2: true },
        bankAccountFormat: { label: 'PromptPay ID · Account · SWIFT', f1Label: 'PromptPay / Account (Bangkok)', f1Val: 'ID 0105564841029 · Acct 084-1-02945-1', f2Label: 'BIC / SWIFT', f2Val: 'VLMTTHBKXXX · Sathorn Bangkok' }
      },
      taxes: { txTaxName: 'Specific Business Tax (3.3% on bank rev)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Stamp Duty (0.05%)', creditFixedPct: 0.0005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Effective Interest Rate (BOT 25% Cap)',
        legalFramework: 'BOT Responsible Lending · Civil Code Cap',
        maxDtiRatio: 0.45,
        usuryCapAnnualPct: 0.25,
        facilities: [
          { key: 'lombard', name: 'SET Securities Lombard Line', short: 'Lombard TH', channel: 'TSD Custody LTV', rateMonth: 0.0046, marginRatio: 0.60, maxTerm: 60 },
          { key: 'bot', name: 'BOT Regulated Executive Loan', short: 'BOT Credit', channel: 'NCB · PromptPay', rateMonth: 0.0075, marginRatio: 0.45, maxTerm: 60 },
          { key: 'corporate', name: 'THOR+ Corporate Facility', short: 'THOR+ TH', channel: 'BAHTNET', rateMonth: 0.0052, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Debt Consolidation (BOT)', short: 'Refi TH', channel: 'dStatement Open Banking', rateMonth: 0.0062, marginRatio: 0.45, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Stock Exchange of Thailand (SET)',
        benchmarkName: 'SET Index',
        riskFreeName: 'THOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SEC Thailand Suitability Rules',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'SET / TSD Clearing (0.04%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'PTT.BK', name: 'PTT Public Company Ltd.', market: 'SET', currency: 'THB', price: 32.5, dy: 0.062 },
          { ticker: 'ADVANC.BK', name: 'Advanced Info Service (AIS)', market: 'SET', currency: 'THB', price: 288.0, dy: 0.036 },
          { ticker: 'KBANK.BK', name: 'Kasikornbank PCL', market: 'SET', currency: 'THB', price: 154.5, dy: 0.049 }
        ]
      }
    }),

    VN: makeTier1({
      centralBank: 'State Bank of Vietnam (SBV)',
      securitiesRegulator: 'SSC (State Securities Commission)',
      fiu: 'AML Department (SBV)',
      privacyLaw: { name: 'Decree 13/2023/ND-CP (PDPD)', code: 'VN PDPD', consentModel: 'opt-in' },
      taxReporting: 'GDT · FATCA Model 1 · SBV FX Reporting',
      aml: { thresholdLocal: 400000000, authority: 'SBV AMLD', standard: 'AML Law 2022 · FATF Grey List EDD', scaProtocol: 'SBV Decision 2345 Biometric (>10M VND)', scaMandatory: true },
      taxId: { label: 'MST (Mã Số Thuế / Tax Code)', placeholder: '10 or 13-digit MST', regex: '^\\d{10}(-?\\d{3})?$', example: '0108410294' },
      paymentRails: {
        instant: { name: 'Napas 247 / VietQR (VND)', badge: 'T+0 · 24/7 SBV', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (Napas 247)', railCode: 'VN-NAPAS' },
        bankClearing: { name: 'IBPS (CITAD) Clearing', badge: 'T+0 · SBV', feePct: 0, fixedUSD: 0.35, settlement: 'T+0 (CITAD)', railCode: 'VN-CITAD' },
        card: { name: 'Napas / Corporate Card', badge: '3DS2 · PCI 4.0', feePct: 0.022, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'VietQR · Account · SWIFT', f1Label: 'Account (Ho Chi Minh City)', f1Val: 'Bank 970436 · Acct 0071-0084-10294', f2Label: 'BIC / SWIFT', f2Val: 'VLMTVNVXXXX · District 1 HCMC' }
      },
      taxes: { txTaxName: 'VAT Exempt (Credit/Banking)', domesticTxTaxPct: 0, crossBorderTaxPct: 0.002, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (Civil Code Art. 468 — 20% Cap)',
        legalFramework: 'SBV Circular 39 · Civil Code 20% Cap',
        maxDtiRatio: 0.45,
        usuryCapAnnualPct: 0.20,
        facilities: [
          { key: 'lombard', name: 'HOSE Securities Margin / Lombard', short: 'Lombard VN', channel: 'VSDC Custody LTV', rateMonth: 0.0085, marginRatio: 0.50, maxTerm: 36 },
          { key: 'consumer', name: 'SBV Regulated Executive Credit', short: 'SBV Credit', channel: 'CIC · Napas 247', rateMonth: 0.0105, marginRatio: 0.45, maxTerm: 60 },
          { key: 'corporate', name: 'Corporate Working Capital Line', short: 'Corporate VN', channel: 'CITAD SBV', rateMonth: 0.0072, marginRatio: 0.45, maxTerm: 48 },
          { key: 'refi', name: 'Loan Refinancing (Circular 06)', short: 'Refi VN', channel: 'SBV Interbank', rateMonth: 0.0082, marginRatio: 0.45, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Ho Chi Minh Stock Exchange (HOSE)',
        benchmarkName: 'VN-Index',
        riskFreeName: 'SBV Refinancing Rate',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SSC Law on Securities',
        exchangeFeePct: 0.001,
        exchangeFeeLabel: 'Vietnam Securities Transfer Tax (0.10% sell)',
        dividendWhtPct: 0.05,
        capitalGainsTaxPct: 0.001,
        hasJcp: false,
        localStocks: [
          { ticker: 'VCB.VN', name: 'Vietcombank', market: 'HOSE', currency: 'VND', price: 93200, dy: 0.012 },
          { ticker: 'FPT.VN', name: 'FPT Corporation', market: 'HOSE', currency: 'VND', price: 146500, dy: 0.015 },
          { ticker: 'HPG.VN', name: 'Hoa Phat Group', market: 'HOSE', currency: 'VND', price: 27400, dy: 0.0 }
        ]
      }
    }),

    NZ: makeTier1({
      centralBank: 'Reserve Bank of New Zealand (RBNZ)',
      securitiesRegulator: 'FMA (Financial Markets Authority)',
      fiu: 'NZ Police Financial Intelligence Unit',
      privacyLaw: { name: 'New Zealand Privacy Act 2020', code: 'NZ Privacy Act', consentModel: 'opt-in' },
      taxReporting: 'IRD · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 10000, authority: 'RBNZ / FMA / NZ FIU', standard: 'AML/CFT Act 2009 · FATF', scaProtocol: 'Payments NZ Open Banking MFA', scaMandatory: true },
      taxId: { label: 'IRD Number / NZBN', placeholder: '8-9 digit IRD / 13-digit NZBN', regex: '^(\\d{2,3}-?\\d{3}-?\\d{3}|\\d{13})$', example: '124-841-029' },
      paymentRails: {
        instant: { name: 'Payments NZ 365 / SBI (NZD)', badge: 'T+0 · 365 Days RBNZ', feePct: 0.0016, fixedUSD: 0, settlement: 'T+0 (SBI 365)', railCode: 'NZ-SBI' },
        bankClearing: { name: 'ESAS RTGS / Direct Credit', badge: 'T+0 · RBNZ', feePct: 0, fixedUSD: 0.40, settlement: 'T+0 (ESAS)', railCode: 'NZ-ESAS' },
        card: { name: 'EFTPOS / Corporate Card', badge: '3DS2 · PCI 4.0', feePct: 0.019, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'NZ Bank-Branch-Account-Suffix', f1Label: 'NZ Account (Auckland)', f1Val: '01-0102-0841029-00', f2Label: 'BIC / SWIFT', f2Val: 'VLMTNZ2AXXX · Auckland' }
      },
      taxes: { txTaxName: 'GST Exempt (Financial Services)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (CCCFA Responsible Lending)',
        legalFramework: 'CCCFA · RBNZ DTI Restrictions',
        maxDtiRatio: 0.40,
        usuryCapAnnualPct: 0.30,
        facilities: [
          { key: 'lombard', name: 'Private Wealth Portfolio Lombard', short: 'Lombard NZ', channel: 'NZClear Custody LTV', rateMonth: 0.0052, marginRatio: 0.65, maxTerm: 60 },
          { key: 'cccfa', name: 'CCCFA Executive Facility', short: 'CCCFA Credit', channel: 'Centrix · Payments NZ', rateMonth: 0.0068, marginRatio: 0.40, maxTerm: 60 },
          { key: 'corporate', name: 'BKBM+ Corporate Treasury Line', short: 'BKBM+ NZ', channel: 'ESAS RTGS', rateMonth: 0.0058, marginRatio: 0.45, maxTerm: 60 },
          { key: 'refi', name: 'Open Banking Refinancing', short: 'Refi NZ', channel: 'Payments NZ API', rateMonth: 0.0055, marginRatio: 0.40, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'New Zealand Exchange (NZX)',
        benchmarkName: 'S&P/NZX 50',
        riskFreeName: 'OCR / BKBM',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FMA FMC Act · Financial Advice Code',
        exchangeFeePct: 0.0003,
        exchangeFeeLabel: 'NZX Clearing (0.03%)',
        dividendWhtPct: 0.15,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'FPH.NZ', name: 'Fisher & Paykel Healthcare', market: 'NZX', currency: 'NZD', price: 37.8, dy: 0.012 },
          { ticker: 'AIA.NZ', name: 'Auckland International Airport', market: 'NZX', currency: 'NZD', price: 8.25, dy: 0.017 },
          { ticker: 'MEL.NZ', name: 'Meridian Energy Ltd.', market: 'NZX', currency: 'NZD', price: 6.12, dy: 0.036 }
        ]
      }
    }),

    QA: makeTier1({
      centralBank: 'Qatar Central Bank (QCB)',
      securitiesRegulator: 'QFMA · QFCRA (Qatar Financial Centre)',
      fiu: 'QFIU (Qatar Financial Information Unit)',
      privacyLaw: { name: 'Qatar Law No. 13/2016 (PDPPL)', code: 'QA PDPPL', consentModel: 'opt-in' },
      taxReporting: 'GTA · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 50000, authority: 'QCB / QFIU', standard: 'Law No. 20/2019 AML/CFT · MENAFATF', scaProtocol: 'QCB Tawtheeq / Biometric 2FA', scaMandatory: true },
      taxId: { label: 'GTA Tax Card / CR / QID', placeholder: '10-digit Tax Card / 11-digit QID', regex: '^(\\d{6,11})$', example: '28410294510' },
      paymentRails: {
        instant: { name: 'Fawran Instant Payments (QAR)', badge: 'T+0 · 24/7 QCB', feePct: 0.0014, fixedUSD: 0, settlement: 'T+0 (QCB Fawran)', railCode: 'QA-FAWRAN' },
        bankClearing: { name: 'QIPS / QATCH Direct Debit', badge: 'T+0 · QCB', feePct: 0, fixedUSD: 0.45, settlement: 'T+0 (QIPS)', railCode: 'QA-QIPS' },
        card: { name: 'NAPS / Himyan / Corporate Card', badge: '3DS2 · PCI 4.0', feePct: 0.018, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'Qatar IBAN (QA29) · BIC', f1Label: 'IBAN (West Bay Doha)', f1Val: 'QA58 DOHB 0000 1234 5678 90AB CDEF G', f2Label: 'BIC / SWIFT', f2Val: 'VLMTQAQAXXX · QFC Doha' }
      },
      taxes: { txTaxName: 'No VAT (0% Domestic)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Sharia Zero-Riba Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'Murabaha Profit Rate (QCB DBR 50%)',
        legalFramework: 'QCB Retail & Sharia Instructions · AAOIFI',
        maxDtiRatio: 0.50,
        usuryCapAnnualPct: 0.18,
        shariaDefault: true,
        facilities: [
          { key: 'murabaha', name: 'QFC Murabaha Private Financing (Sharia)', short: 'Murabaha QA', channel: 'QCB Sharia Supervisory', rateMonth: 0.0038, marginRatio: 0.50, maxTerm: 72, sharia: true },
          { key: 'ijara', name: 'Ijara Property & Asset Lease', short: 'Ijara QA', channel: 'QCB Credit Bureau', rateMonth: 0.0035, marginRatio: 0.50, maxTerm: 72, sharia: true },
          { key: 'lombard', name: 'Sukuk / QSE Collateral Facility', short: 'Sukuk LTV QA', channel: 'Edaa Qatar Custody', rateMonth: 0.0033, marginRatio: 0.65, maxTerm: 60, sharia: true },
          { key: 'refi', name: 'Liability Buyout (QCB)', short: 'Buyout QA', channel: 'Fawran / QIPS', rateMonth: 0.0036, marginRatio: 0.50, maxTerm: 72, sharia: true }
        ]
      },
      equities: {
        exchange: 'Qatar Stock Exchange (QSE)',
        benchmarkName: 'QE Index',
        riskFreeName: 'QMR / QIBOR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'QFMA / QFCRA COB Rules',
        exchangeFeePct: 0.001,
        exchangeFeeLabel: 'QSE / Edaa Clearing (0.10%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'QNBK.QA', name: 'Qatar National Bank (QNB)', market: 'QSE', currency: 'QAR', price: 17.2, dy: 0.041 },
          { ticker: 'QIBK.QA', name: 'Qatar Islamic Bank (Sharia)', market: 'QSE', currency: 'QAR', price: 21.1, dy: 0.036 },
          { ticker: 'IQCD.QA', name: 'Industries Qatar QPSC', market: 'QSE', currency: 'QAR', price: 13.4, dy: 0.058 }
        ]
      }
    }),

    PE: makeTier1({
      centralBank: 'Banco Central de Reserva del Perú (BCRP)',
      securitiesRegulator: 'SMV · SBS',
      fiu: 'UIF-Perú (SBS)',
      privacyLaw: { name: 'Ley 29733 (Protección de Datos Personales)', code: 'Ley 29733 PE', consentModel: 'opt-in' },
      taxReporting: 'SUNAT · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 37500, authority: 'UIF-Perú / SBS', standard: 'SPLAFT SBS · GAFILAT', scaProtocol: 'SBS Autenticación Reforzada (2FA)', scaMandatory: true },
      taxId: { label: 'RUC / DNI (SUNAT)', placeholder: '20123456789 (11-digit RUC)', regex: '^((10|20)\\d{9}|\\d{8})$', example: '20608410294' },
      paymentRails: {
        instant: { name: 'CCE Transferencia Inmediata / Yape-Plin', badge: 'T+0 · 24/7 BCRP', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (CCE Interop)', railCode: 'PE-CCE' },
        bankClearing: { name: 'LBTR BCRP / CCI Clearing', badge: 'T+0 · BCRP', feePct: 0, fixedUSD: 0.40, settlement: 'T+0 (LBTR)', railCode: 'PE-LBTR' },
        card: { name: 'Tarjeta Corporate (Cuotas)', badge: 'Hasta 12x · PCI 4.0', feePct: 0.025, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'CCI (20 dígitos) · RUC · SWIFT', f1Label: 'CCI Interbancario (Lima)', f1Val: '002-193-008410294510-18', f2Label: 'RUC / SWIFT', f2Val: 'RUC 20608410294 · VLMTPELMXXX' }
      },
      taxes: { txTaxName: 'ITF (0,005% Impuesto Transacciones Fin.)', domesticTxTaxPct: 0.00005, crossBorderTaxPct: 0.00005, creditTaxName: 'ITF Desembolso (0,005%)', creditFixedPct: 0.00005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TCEA (Tope BCRP Ley 31143)',
        legalFramework: 'Ley 31143 (Tope BCRP) · SBS Transparencia',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.45,
        facilities: [
          { key: 'lombard', name: 'Crédito con Garantía Bursátil (CAVALI)', short: 'Lombard PE', channel: 'CAVALI Custody LTV', rateMonth: 0.0075, marginRatio: 0.60, maxTerm: 60 },
          { key: 'planilla', name: 'Crédito por Descuento de Planilla', short: 'Planilla PE', channel: 'SBS · Central de Riesgos', rateMonth: 0.0115, marginRatio: 0.35, maxTerm: 60 },
          { key: 'corporate', name: 'Línea Corporativa PEN/USD', short: 'Corporate PE', channel: 'LBTR BCRP', rateMonth: 0.0085, marginRatio: 0.40, maxTerm: 60 },
          { key: 'refi', name: 'Compra de Deuda (SBS)', short: 'Compra Deuda', channel: 'CCE Interbancaria', rateMonth: 0.0098, marginRatio: 0.35, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Bolsa de Valores de Lima (BVL · nuam)',
        benchmarkName: 'S&P/BVL Peru General',
        riskFreeName: 'Tasa Referencia BCRP',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SMV Ley del Mercado de Valores',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'BVL / CAVALI (0,05%)',
        dividendWhtPct: 0.05,
        capitalGainsTaxPct: 0.05,
        hasJcp: false,
        localStocks: [
          { ticker: 'BAP', name: 'Credicorp Ltd. (Peru)', market: 'BVL / NYSE', currency: 'USD', price: 184.5, dy: 0.048 },
          { ticker: 'SCCO', name: 'Southern Copper Corp.', market: 'BVL / NYSE', currency: 'USD', price: 96.4, dy: 0.029 },
          { ticker: 'IFS', name: 'Intercorp Financial Services', market: 'BVL / NYSE', currency: 'USD', price: 30.2, dy: 0.044 }
        ]
      }
    }),

    UY: makeTier1({
      centralBank: 'Banco Central del Uruguay (BCU)',
      securitiesRegulator: 'SSFS (Superintendencia de Servicios Financieros)',
      fiu: 'UIAF (Unidad de Información y Análisis Financiero)',
      privacyLaw: { name: 'Ley 18.331 (Protección de Datos · URCDP — EU Adequacy)', code: 'Ley 18.331 UY', consentModel: 'opt-in' },
      taxReporting: 'DGI · OECD CRS · FATCA Model 1',
      aml: { thresholdLocal: 420000, authority: 'UIAF / BCU', standard: 'Ley 19.574 Integral LA/FT · GAFILAT', scaProtocol: 'BCU 2FA · Token Digital', scaMandatory: true },
      taxId: { label: 'RUT / Cédula de Identidad (DGI)', placeholder: '211234560019 (12-digit RUT)', regex: '^(\\d{12}|\\d{7,8})$', example: '218410290014' },
      paymentRails: {
        instant: { name: 'SPI Transferencia Instantánea 24x7 (UYU/USD)', badge: 'T+0 · 24/7 BCU', feePct: 0.0018, fixedUSD: 0, settlement: 'T+0 (BCU SPI)', railCode: 'UY-SPI' },
        bankClearing: { name: 'SISTARBANC / Cámara Compensadora', badge: 'T+1 · BCU', feePct: 0, fixedUSD: 0.50, settlement: 'T+1 (SISTARBANC)', railCode: 'UY-SISTA' },
        card: { name: 'Tarjeta Corporate (Cuotas)', badge: 'Hasta 12x · PCI 4.0', feePct: 0.023, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Cuenta BCU · RUT · SWIFT', f1Label: 'Cuenta (Montevideo)', f1Val: 'Valmont Uruguay · CC 001-841029-4', f2Label: 'BIC / SWIFT', f2Val: 'VLMTUYMMXXX · World Trade Center' }
      },
      taxes: { txTaxName: 'Exento IVA (Servicios Financieros)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'IVA s/ intereses consumo (Lombard exento)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TEA (Topes de Usura Ley 18.212 BCU)',
        legalFramework: 'Ley 18.212 (Topes Usura BCU) · Central de Riesgos',
        maxDtiRatio: 0.35,
        usuryCapAnnualPct: 0.42,
        facilities: [
          { key: 'lombard', name: 'Crédito Lombard Offshore/Local (USD/UYU)', short: 'Lombard UY', channel: 'BCU Regulated Custody', rateMonth: 0.0052, marginRatio: 0.65, maxTerm: 60 },
          { key: 'retencion', name: 'Crédito con Retención de Haberes (Ley 17.829)', short: 'Retención UY', channel: 'BPS · Central Riesgos', rateMonth: 0.0125, marginRatio: 0.35, maxTerm: 60 },
          { key: 'ui', name: 'Financiamiento en Unidades Indexadas (UI)', short: 'UI+ UY', channel: 'BCU UI', rateMonth: 0.0055, marginRatio: 0.35, maxTerm: 84 },
          { key: 'refi', name: 'Reestructuración & Portabilidad', short: 'Refi UY', channel: 'SPI BCU', rateMonth: 0.0095, marginRatio: 0.35, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Bolsa de Valores de Montevideo (BVM) · BEVSA',
        benchmarkName: 'BEVSA / S&P Global',
        riskFreeName: 'TPM BCU',
        settlementCycle: 'T+2',
        suitabilityNorm: 'BCU SSFS Normas Mercado Valores',
        exchangeFeePct: 0.0005,
        exchangeFeeLabel: 'BVM / BEVSA Clearing (0,05%)',
        dividendWhtPct: 0.07,
        capitalGainsTaxPct: 0.12,
        hasJcp: false,
        localStocks: [
          { ticker: 'DLO', name: 'dLocal Limited (Uruguay)', market: 'NASDAQ', currency: 'USD', price: 11.4, dy: 0.0 },
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.5, dy: 0.0132 },
          { ticker: 'SCHD', name: 'Schwab US Dividend Equity', market: 'NYSE', currency: 'USD', price: 84.1, dy: 0.0365 }
        ]
      }
    }),

    PA: makeTier1({
      centralBank: 'Superintendencia de Bancos de Panamá (SBP)',
      securitiesRegulator: 'SMV (Superintendencia del Mercado de Valores)',
      fiu: 'UAF Panamá',
      privacyLaw: { name: 'Ley 81 de 2019 (ANTAI)', code: 'Ley 81 PA', consentModel: 'opt-in' },
      taxReporting: 'DGI · OECD CRS · FATCA Model 1 · Territorial Tax',
      aml: { thresholdLocal: 10000, authority: 'SBP / UAF Panamá', standard: 'Ley 23/2015 PBC/FT · GAFILAT', scaProtocol: 'SBP Token / Biometric 2FA', scaMandatory: true },
      taxId: { label: 'RUC / Cédula (DGI Panamá)', placeholder: '155684102-2-2020 DV 45', regex: '^[A-Z0-9- ]{6,24}$', example: '155684102-2-2020' },
      paymentRails: {
        instant: { name: 'ACH Xpress / Yappy (USD/PAB)', badge: 'T+0 · 24/7 Telered', feePct: 0.0018, fixedUSD: 0.25, settlement: 'T+0 (ACH Xpress)', railCode: 'PA-ACHX' },
        bankClearing: { name: 'ACH Directo / Wire USD', badge: 'T+1 · Telered', feePct: 0, fixedUSD: 1.0, settlement: 'T+1 (Telered)', railCode: 'PA-ACH' },
        card: { name: 'Corporate Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.023, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Account USD · SWIFT (Centro Bancario)', f1Label: 'Beneficiary (Costa del Este)', f1Val: 'Valmont Private Panamá S.A. · Acct 03-84-102945', f2Label: 'BIC / SWIFT', f2Val: 'VLMTPAPAXXX · Ciudad de Panamá' }
      },
      taxes: { txTaxName: 'Territorial Tax System (0% Foreign Income)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'FECI (1% sobre préstamos locales)', creditFixedPct: 0.005, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'TEA (SBP Transparencia)',
        legalFramework: 'SBP Ley Bancaria · Descuento Directo',
        maxDtiRatio: 0.45,
        usuryCapAnnualPct: 0.28,
        facilities: [
          { key: 'lombard', name: 'Centro Bancario USD Lombard', short: 'Lombard PA', channel: 'LatinClear Custody LTV', rateMonth: 0.0054, marginRatio: 0.65, maxTerm: 60 },
          { key: 'descuento', name: 'Préstamo por Descuento Directo', short: 'Descuento PA', channel: 'APC Experian · ACH', rateMonth: 0.0072, marginRatio: 0.45, maxTerm: 72 },
          { key: 'corporate', name: 'Regional LatAm Trade Line (USD)', short: 'Trade USD PA', channel: 'SWIFT / Fedwire', rateMonth: 0.0058, marginRatio: 0.50, maxTerm: 60 },
          { key: 'refi', name: 'Consolidación & Refinanciamiento', short: 'Refi PA', channel: 'ACH Xpress', rateMonth: 0.0062, marginRatio: 0.45, maxTerm: 72 }
        ]
      },
      equities: {
        exchange: 'Latinex (Bolsa Latinoamericana de Valores)',
        benchmarkName: 'BVPSI / S&P 500',
        riskFreeName: 'SOFR',
        settlementCycle: 'T+2',
        suitabilityNorm: 'SMV Panamá (Idoneidad)',
        exchangeFeePct: 0.0004,
        exchangeFeeLabel: 'Latinex / LatinClear (0,04%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'CPA', name: 'Copa Holdings S.A. (Panama)', market: 'NYSE / Latinex', currency: 'USD', price: 94.2, dy: 0.068 },
          { ticker: 'BLX', name: 'Bladex (Banco Latinoamericano)', market: 'NYSE', currency: 'USD', price: 35.8, dy: 0.056 },
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.5, dy: 0.0132 }
        ]
      }
    }),

    BM: makeTier1({
      centralBank: 'Bermuda Monetary Authority (BMA)',
      securitiesRegulator: 'BMA (Investment Business & Insurance)',
      fiu: 'FIA (Financial Intelligence Agency)',
      privacyLaw: { name: 'PIPA (Personal Information Protection Act 2025)', code: 'BM PIPA', consentModel: 'opt-in' },
      taxReporting: 'OECD CRS · US FATCA Model 2 · Pillar Two CIT',
      aml: { thresholdLocal: 10000, authority: 'BMA / FIA', standard: 'Proceeds of Crime (AML/ATF) Regs · CFATF', scaProtocol: 'BMA Operational Cyber Risk 2FA', scaMandatory: true },
      taxId: { label: 'BMA Entity No. / Reg. No.', placeholder: 'BM-54102 / FATCA GIIN', regex: '^[A-Z0-9.-]{5,22}$', example: 'BM-54102' },
      paymentRails: {
        instant: { name: 'Bermuda Domestic Wire (BMD/USD)', badge: 'T+0 · 1:1 USD Peg', feePct: 0.0018, fixedUSD: 1.5, settlement: 'T+0 (Hamilton)', railCode: 'BM-WIRE' },
        bankClearing: { name: 'Local Clearing / Correspondent Fedwire', badge: 'T+1 · BMA', feePct: 0.001, fixedUSD: 2.0, settlement: 'T+1', railCode: 'BM-ACH' },
        card: { name: 'Private Corporate Card', badge: '3DS2 · PCI 4.0', feePct: 0.023, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'SWIFT BIC · Hamilton Account (BMD/USD)', f1Label: 'Beneficiary (Hamilton)', f1Val: 'Valmont Bermuda Trust Ltd · Acct BM-841029', f2Label: 'BIC / SWIFT', f2Val: 'VLMTBMHMXXX · Front Street' }
      },
      taxes: { txTaxName: 'No VAT/Sales Tax (0% Financial)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (BMA Banking Code)',
        legalFramework: 'BMA Prudential Rules · Reinsurance Collateral',
        maxDtiRatio: 0.55,
        usuryCapAnnualPct: 0.24,
        facilities: [
          { key: 'lombard', name: 'Reinsurance / ILS Collateral Lombard', short: 'ILS Lombard', channel: 'BMA Custody LTV', rateMonth: 0.0049, marginRatio: 0.65, maxTerm: 60 },
          { key: 'trust', name: 'Bermuda Purpose Trust Credit Line', short: 'Trust Line BM', channel: 'Hamilton Fiduciary', rateMonth: 0.0052, marginRatio: 0.55, maxTerm: 60 },
          { key: 'corporate', name: 'USD Corporate Liquidity Line', short: 'Corporate BM', channel: 'Fedwire Correspondent', rateMonth: 0.0054, marginRatio: 0.55, maxTerm: 48 },
          { key: 'refi', name: 'Cross-Border Refinancing', short: 'Refi BM', channel: 'ISO 20022 SWIFT', rateMonth: 0.0048, marginRatio: 0.55, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Bermuda Stock Exchange (BSX) · NYSE',
        benchmarkName: 'BSX / S&P 500',
        riskFreeName: 'SOFR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'BMA Investment Business Act',
        exchangeFeePct: 0.0002,
        exchangeFeeLabel: 'BSX / Global Clearing (0.02%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'ACGL', name: 'Arch Capital Group (Bermuda)', market: 'NASDAQ', currency: 'USD', price: 96.8, dy: 0.0 },
          { ticker: 'RNR', name: 'RenaissanceRe Holdings (Bermuda)', market: 'NYSE', currency: 'USD', price: 256.4, dy: 0.006 },
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.5, dy: 0.0132 }
        ]
      }
    }),

    VG: makeTier1({
      centralBank: 'BVI Financial Services Commission (BVI FSC)',
      securitiesRegulator: 'BVI FSC (SIBA)',
      fiu: 'BVI FIA (Financial Investigation Agency)',
      privacyLaw: { name: 'BVI Data Protection Act 2021', code: 'BVI DPA', consentModel: 'opt-in' },
      taxReporting: 'ITA · OECD CRS · US FATCA Model 1 · Economic Substance',
      aml: { thresholdLocal: 10000, authority: 'BVI FSC / FIA', standard: 'BVI AML Code of Practice · CFATF', scaProtocol: 'BVI FSC Strong 2FA', scaMandatory: true },
      taxId: { label: 'BVI Company No. / GIIN', placeholder: 'BVI-2084102 / FATCA GIIN', regex: '^[A-Z0-9.-]{5,22}$', example: 'BVI-2084102' },
      paymentRails: {
        instant: { name: 'USD Correspondent Wire (Fedwire)', badge: 'T+0 · USD Official', feePct: 0.002, fixedUSD: 2.0, settlement: 'T+0 (USD Wire)', railCode: 'VG-USD' },
        bankClearing: { name: 'Road Town Local Clearing', badge: 'T+1 · BVI FSC', feePct: 0.001, fixedUSD: 2.0, settlement: 'T+1', railCode: 'VG-ACH' },
        card: { name: 'Private Offshore Corporate Card', badge: '3DS2 · PCI 4.0', feePct: 0.025, fixedUSD: 0, settlement: 'T+2', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'SWIFT BIC · USD Correspondent', f1Label: 'Beneficiary (Road Town)', f1Val: 'Valmont BVI Holding Ltd · Tortola', f2Label: 'BIC / SWIFT', f2Val: 'VLMTVGVVXXX · USD Correspondent' }
      },
      taxes: { txTaxName: 'Tax-Neutral Jurisdiction (0% Direct Tax)', domesticTxTaxPct: 0, crossBorderTaxPct: 0, creditTaxName: 'Exempt (0%)', creditFixedPct: 0, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (BVI FSC Private Banking)',
        legalFramework: 'BVI Business Companies Act · SIBA',
        maxDtiRatio: 0.60,
        usuryCapAnnualPct: 0.25,
        facilities: [
          { key: 'lombard', name: 'BVI Holding Portfolio Lombard (USD)', short: 'Lombard VG', channel: 'Global Prime Custody', rateMonth: 0.0052, marginRatio: 0.65, maxTerm: 60 },
          { key: 'trust', name: 'VISTA Trust Liquidity Facility', short: 'VISTA Line', channel: 'Tortola Fiduciary', rateMonth: 0.0050, marginRatio: 0.60, maxTerm: 60 },
          { key: 'corporate', name: 'Cross-Border SPV Credit Line', short: 'SPV Line VG', channel: 'USD Correspondent', rateMonth: 0.0056, marginRatio: 0.55, maxTerm: 48 },
          { key: 'refi', name: 'Offshore Facility Refinancing', short: 'Refi VG', channel: 'ISO 20022 SWIFT', rateMonth: 0.0049, marginRatio: 0.60, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Global Custody Access (NYSE · LSE · HKEX)',
        benchmarkName: 'S&P 500 (USD)',
        riskFreeName: 'SOFR',
        settlementCycle: 'T+1',
        suitabilityNorm: 'BVI FSC SIBA · Professional Investor',
        exchangeFeePct: 0.0002,
        exchangeFeeLabel: 'Global Prime Clearing (0.02%)',
        dividendWhtPct: 0,
        capitalGainsTaxPct: 0,
        hasJcp: false,
        localStocks: [
          { ticker: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'NYSE', currency: 'USD', price: 604.5, dy: 0.0132 },
          { ticker: 'MSFT', name: 'Microsoft Corp.', market: 'NASDAQ', currency: 'USD', price: 446.2, dy: 0.0072 },
          { ticker: 'SCHD', name: 'Schwab US Dividend Equity', market: 'NYSE', currency: 'USD', price: 84.1, dy: 0.0365 }
        ]
      }
    }),

    NG: makeTier1({
      centralBank: 'Central Bank of Nigeria (CBN)',
      securitiesRegulator: 'SEC Nigeria',
      fiu: 'NFIU (Nigerian Financial Intelligence Unit)',
      privacyLaw: { name: 'NDPA 2023 (Nigeria Data Protection Act · NDPC)', code: 'NDPA NG', consentModel: 'opt-in' },
      taxReporting: 'FIRS · OECD CRS · CBN FX Reporting',
      aml: { thresholdLocal: 5000000, authority: 'NFIU / CBN (MLPPA 2022)', standard: 'MLPPA 2022 · GIABA / FATF EDD', scaProtocol: 'CBN BVN / NIN + Hardware Token 2FA', scaMandatory: true },
      taxId: { label: 'FIRS TIN / RC No. / BVN', placeholder: '10-digit TIN / 11-digit BVN', regex: '^(\\d{8,11}(-?\\d{4})?|RC\\d{5,8})$', example: '2084102945' },
      paymentRails: {
        instant: { name: 'NIP (NIBSS Instant Payment · NGN)', badge: 'T+0 · 24/7 NIBSS', feePct: 0.0022, fixedUSD: 0, settlement: 'T+0 (NIBSS NIP)', railCode: 'NG-NIP' },
        bankClearing: { name: 'CBN RTGS / NIBSS Direct Debit', badge: 'T+0 · CBN', feePct: 0, fixedUSD: 0.30, settlement: 'T+0 (CBN RTGS)', railCode: 'NG-RTGS' },
        card: { name: 'Verve / Corporate Card (3DS2)', badge: 'PCI-DSS v4.0', feePct: 0.015, fixedUSD: 0, settlement: 'T+1', maxInstallments: 1, requires3ds2: true },
        bankAccountFormat: { label: 'NUBAN (10 digits) · Bank Code · SWIFT', f1Label: 'NUBAN (Victoria Island Lagos)', f1Val: 'NUBAN 0084102945 · Bank 058', f2Label: 'BIC / SWIFT', f2Val: 'VLMTNGLAXXX · Lagos' }
      },
      taxes: { txTaxName: 'EMT Levy (₦50) + VAT (7.5% on fee)', domesticTxTaxPct: 0.0005, crossBorderTaxPct: 0.002, creditTaxName: 'Stamp Duty (0.125%)', creditFixedPct: 0.00125, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR (CBN Consumer Protection)',
        legalFramework: 'CBN Consumer Protection · GSI Recovery',
        maxDtiRatio: 0.33,
        usuryCapAnnualPct: 0.42,
        facilities: [
          { key: 'lombard', name: 'NGX / FGN Bond Collateral Line', short: 'Lombard NG', channel: 'CSCS Custody LTV', rateMonth: 0.0195, marginRatio: 0.55, maxTerm: 36 },
          { key: 'salary', name: 'GSI-Backed Salary Facility (33% DTI)', short: 'GSI Credit', channel: 'NIBSS GSI · BVN', rateMonth: 0.0225, marginRatio: 0.33, maxTerm: 48 },
          { key: 'corporate', name: 'MPR+ Corporate Treasury Line', short: 'Corporate NG', channel: 'CBN RTGS', rateMonth: 0.021, marginRatio: 0.40, maxTerm: 48 },
          { key: 'refi', name: 'Refinancing & Consolidation', short: 'Refi NG', channel: 'NIP / CreditRegistry', rateMonth: 0.0205, marginRatio: 0.33, maxTerm: 48 }
        ]
      },
      equities: {
        exchange: 'Nigerian Exchange (NGX)',
        benchmarkName: 'NGX All-Share (ASI)',
        riskFreeName: 'CBN MPR / NIBOR',
        settlementCycle: 'T+3',
        suitabilityNorm: 'SEC Nigeria ISA Rules',
        exchangeFeePct: 0.003,
        exchangeFeeLabel: 'NGX / CSCS / SEC Fee (0.30%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0.10,
        hasJcp: false,
        localStocks: [
          { ticker: 'DANGCEM.LG', name: 'Dangote Cement plc', market: 'NGX', currency: 'NGN', price: 478.8, dy: 0.062 },
          { ticker: 'GTCO.LG', name: 'Guaranty Trust Holding Co.', market: 'NGX', currency: 'NGN', price: 54.5, dy: 0.069 },
          { ticker: 'MTNN.LG', name: 'MTN Nigeria Comm. plc', market: 'NGX', currency: 'NGN', price: 210.0, dy: 0.045 }
        ]
      }
    }),

    EG: makeTier1({
      centralBank: 'Central Bank of Egypt (CBE / البنك المركزي المصري)',
      securitiesRegulator: 'FRA (Financial Regulatory Authority)',
      fiu: 'EMLCU (Egyptian Money Laundering Combating Unit)',
      privacyLaw: { name: 'Egypt Data Protection Law No. 151/2020', code: 'EG Law 151', consentModel: 'opt-in' },
      taxReporting: 'ETA · FATCA Model 1 · CBE FX Rules',
      aml: { thresholdLocal: 500000, authority: 'EMLCU / CBE', standard: 'Law No. 80/2002 (amended) · MENAFATF', scaProtocol: 'CBE InstaPay IPA / Hard Token 2FA', scaMandatory: true },
      taxId: { label: 'ETA Tax Reg. No. (9 digits) / National ID', placeholder: '123-456-789 / 14-digit ID', regex: '^(\\d{3}-?\\d{3}-?\\d{3}|\\d{14})$', example: '482-910-475' },
      paymentRails: {
        instant: { name: 'InstaPay Egypt (IPN · EGP)', badge: 'T+0 · 24/7 CBE', feePct: 0.0015, fixedUSD: 0, settlement: 'T+0 (CBE IPN)', railCode: 'EG-INSTAPAY' },
        bankClearing: { name: 'CBE RTGS / ACH Egypt', badge: 'T+0 · CBE', feePct: 0, fixedUSD: 0.35, settlement: 'T+0 (CBE RTGS)', railCode: 'EG-RTGS' },
        card: { name: 'Meeza / Corporate Card (3DS2)', badge: 'Up to 12x · PCI 4.0', feePct: 0.022, fixedUSD: 0, settlement: 'T+2', maxInstallments: 12, requires3ds2: true },
        bankAccountFormat: { label: 'Egyptian IBAN (EG29) · IPA · BIC', f1Label: 'IBAN (New Cairo)', f1Val: 'EG38 0019 0005 0000 0000 2631 8000 2', f2Label: 'BIC / SWIFT', f2Val: 'VLMTEGCAXXX · Cairo' }
      },
      taxes: { txTaxName: 'VAT Exempt (Core Banking)', domesticTxTaxPct: 0, crossBorderTaxPct: 0.002, creditTaxName: 'Stamp Duty (0.10% quarterly)', creditFixedPct: 0.004, creditDailyPct: 0 },
      credit: {
        effectiveRateLabel: 'APR / Murabaha Rate (CBE DBR 50%)',
        legalFramework: 'CBE DBR 50% Rule · FRA Sharia Standards',
        maxDtiRatio: 0.50,
        usuryCapAnnualPct: 0.35,
        shariaDefault: true,
        facilities: [
          { key: 'murabaha', name: 'Murabaha Islamic Financing (CBE)', short: 'Murabaha EG', channel: 'CBE Sharia Supervisory', rateMonth: 0.0175, marginRatio: 0.50, maxTerm: 60, sharia: true },
          { key: 'lombard', name: 'EGX / T-Bill Collateral Facility', short: 'Lombard EG', channel: 'MCDR Custody LTV', rateMonth: 0.0195, marginRatio: 0.60, maxTerm: 48 },
          { key: 'payroll', name: 'Payroll Transfer Loan (DBR 50%)', short: 'Payroll EG', channel: 'I-Score · InstaPay', rateMonth: 0.021, marginRatio: 0.50, maxTerm: 60 },
          { key: 'refi', name: 'Liability Buyout (CBE)', short: 'Buyout EG', channel: 'CBE RTGS', rateMonth: 0.019, marginRatio: 0.50, maxTerm: 60 }
        ]
      },
      equities: {
        exchange: 'Egyptian Exchange (EGX)',
        benchmarkName: 'EGX 30',
        riskFreeName: 'CONIA / CBE Corridor',
        settlementCycle: 'T+2',
        suitabilityNorm: 'FRA Capital Market Law 95',
        exchangeFeePct: 0.00125,
        exchangeFeeLabel: 'EGX / MCDR + Stamp Tax (0.125%)',
        dividendWhtPct: 0.10,
        capitalGainsTaxPct: 0.10,
        hasJcp: false,
        localStocks: [
          { ticker: 'COMI.CA', name: 'Commercial International Bank (CIB)', market: 'EGX', currency: 'EGP', price: 82.4, dy: 0.018 },
          { ticker: 'TMGH.CA', name: 'Talaat Moustafa Group', market: 'EGX', currency: 'EGP', price: 58.6, dy: 0.009 },
          { ticker: 'EAST.CA', name: 'Eastern Company S.A.E.', market: 'EGX', currency: 'EGP', price: 29.5, dy: 0.092 }
        ]
      }
    })
  };

  /* ==========================================================================
     INSTITUTIONAL MACRO & PRUDENTIAL METADATA BY COUNTRY
     [fiscalYear, bankingWeek, depositInsurance, fxRegime, policyRateLabel]
     ========================================================================== */
  const COUNTRY_FINANCE_META = {
    BR: ['Jan–Dec', 'Mon–Fri', 'FGC · R$ 250.000 / CPF', 'Managed Float · BACEN RDE/IOF', 'Selic 12.25%'],
    US: ['Jan–Dec (Fed Oct–Sep)', 'Mon–Fri', 'FDIC $250,000 · SIPC $500,000', 'Free-Floating · Open Capital', 'Fed Funds 4.50%'],
    CH: ['Jan–Dec', 'Mon–Fri', 'esisuisse · CHF 100,000', 'Free-Floating · Open Capital', 'SNB Policy 0.50%'],
    GB: ['Apr–Mar (6 Apr)', 'Mon–Fri', 'FSCS · £85,000 / Institution', 'Free-Floating · Open Capital', 'BoE Bank Rate 4.75%'],
    DE: ['Jan–Dec', 'Mon–Fri', 'EU DGS · €100,000 (EdB)', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    FR: ['Jan–Dec', 'Mon–Fri', 'FGDR (EU DGS) · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    IT: ['Jan–Dec', 'Mon–Fri', 'FITD (EU DGS) · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    ES: ['Jan–Dec', 'Mon–Fri', 'FGD (EU DGS) · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    PT: ['Jan–Dec', 'Mon–Fri', 'FGD (EU DGS) · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    NL: ['Jan–Dec', 'Mon–Fri', 'DNB DGS · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    LU: ['Jan–Dec', 'Mon–Fri', 'FGDL (EU DGS) · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    IE: ['Jan–Dec', 'Mon–Fri', 'CBI DGS · €100,000', 'Free-Floating (EUR) · Open', 'ECB Deposit 3.00%'],
    SE: ['Jan–Dec', 'Mon–Fri', 'Riksgälden · SEK 1,050,000', 'Free-Floating · Open Capital', 'Riksbank 2.50%'],
    NO: ['Jan–Dec', 'Mon–Fri', 'Bankenes Sikringsfond · NOK 2M', 'Free-Floating · Open Capital', 'Norges Bank 4.50%'],
    DK: ['Jan–Dec', 'Mon–Fri', 'Garantiformuen · €100,000 eq.', 'EUR ERM II Pegged (±2.25%)', 'Nationalbank 2.60%'],
    PL: ['Jan–Dec', 'Mon–Fri', 'BFG (EU DGS) · €100,000 eq.', 'Free-Floating · Open Capital', 'NBP Ref 5.75%'],
    TR: ['Jan–Dec', 'Mon–Fri', 'TMSF · TRY 950,000', 'Managed Float · CBRT FX Rules', 'CBRT Repo 47.50%'],
    IL: ['Jan–Dec', 'Sun–Thu', 'Bank of Israel Systemic Backstop', 'Free-Floating · Open Capital', 'BoI Rate 4.50%'],
    JP: ['Apr–Mar', 'Mon–Fri', 'DICJ · ¥10,000,000', 'Free-Floating · Open Capital', 'BOJ Policy 0.50%'],
    CN: ['Jan–Dec', 'Mon–Fri', 'PBOC DIS · ¥500,000', 'Managed Float · SAFE $50k Quota', 'PBOC 1Y LPR 3.10%'],
    IN: ['Apr–Mar', 'Mon–Fri', 'DICGC · ₹500,000', 'Managed Float · FEMA / LRS $250k', 'RBI Repo 6.50%'],
    SG: ['Apr–Mar', 'Mon–Fri', 'SDIC · S$100,000', 'MAS S$NEER Band · Open Capital', 'SORA ~3.10%'],
    HK: ['Apr–Mar', 'Mon–Fri', 'HKDPS · HK$800,000', 'Linked Exchange Rate (USD Peg)', 'HKMA Base 4.75%'],
    TW: ['Jan–Dec', 'Mon–Fri', 'CDIC Taiwan · NT$3,000,000', 'Managed Float · CBC FX Rules', 'CBC Discount 2.00%'],
    KR: ['Jan–Dec', 'Mon–Fri', 'KDIC · ₩50,000,000', 'Free-Floating · FETCA Reporting', 'BOK Base 3.00%'],
    AU: ['Jul–Jun', 'Mon–Fri', 'APRA FCS · A$250,000', 'Free-Floating · Open Capital', 'RBA Cash 4.35%'],
    NZ: ['Apr–Mar', 'Mon–Fri', 'RBNZ DCS · NZ$100,000', 'Free-Floating · Open Capital', 'RBNZ OCR 4.25%'],
    CA: ['Jan–Dec', 'Mon–Fri', 'CDIC · C$100,000 / Category', 'Free-Floating · Open Capital', 'BoC Overnight 3.25%'],
    MX: ['Jan–Dec', 'Mon–Fri', 'IPAB · 400,000 UDIS (~MX$3.3M)', 'Free-Floating · Open Capital', 'Banxico 10.00%'],
    AR: ['Jan–Dec', 'Mon–Fri', 'SEDESA · ARS 25,000,000', 'Crawling Peg · BCRA MULC', 'BCRA Policy 32.00%'],
    CL: ['Jan–Dec', 'Mon–Fri', 'Garantía Estatal · 400 UF', 'Free-Floating · Open Capital', 'BCCh TPM 5.00%'],
    CO: ['Jan–Dec', 'Mon–Fri', 'Fogafín · COP 50,000,000', 'Free-Floating · BanRep FX Decl.', 'BanRep 9.50%'],
    PE: ['Jan–Dec', 'Mon–Fri', 'FSD · S/ 121,600', 'Managed Float · Bi-Monetary', 'BCRP Ref 5.00%'],
    UY: ['Jan–Dec', 'Mon–Fri', 'COPAB · 10,000 USD / 250k UI', 'Free-Floating · Open Capital', 'BCU TPM 8.75%'],
    PA: ['Jan–Dec', 'Mon–Fri', 'SBP Prudential Supervision', 'Dollarized (USD/PAB 1:1)', 'SOFR ~4.50%'],
    SA: ['Jan–Dec', 'Sun–Thu', 'SAMA Depositor Protection (SAR 100k)', 'USD Pegged (3.75 SAR/USD)', 'SAMA Repo 5.00%'],
    AE: ['Jan–Dec', 'Mon–Fri', 'CBUAE Prudential Framework', 'USD Pegged (3.6725 AED/USD)', 'CBUAE Base 4.40%'],
    QA: ['Jan–Dec', 'Sun–Thu', 'QCB Systemic Framework', 'USD Pegged (3.64 QAR/USD)', 'QCB Repo 4.85%'],
    ID: ['Jan–Dec', 'Mon–Fri', 'LPS · IDR 2,000,000,000', 'Managed Float · BI FX Rules', 'BI Rate 6.00%'],
    MY: ['Jan–Dec', 'Mon–Fri', 'PIDM · RM 250,000', 'Managed Float · BNM FEA', 'BNM OPR 3.00%'],
    TH: ['Oct–Sep', 'Mon–Fri', 'DPA Thailand · THB 1,000,000', 'Managed Float · BOT FX', 'BOT Policy 2.25%'],
    VN: ['Jan–Dec', 'Mon–Fri', 'DIV · VND 125,000,000', 'Managed Band · SBV FX Controls', 'SBV Refinancing 4.50%'],
    ZA: ['Mar–Feb', 'Mon–Fri', 'CODI (SARB) · R 100,000', 'Free-Floating · SARB ExCon', 'SARB Repo 7.75%'],
    NG: ['Jan–Dec', 'Mon–Fri', 'NDIC · ₦5,000,000', 'Managed Float · CBN NAFEM', 'CBN MPR 27.50%'],
    EG: ['Jul–Jun', 'Sun–Thu', 'CBE Banking Sector Guarantee', 'Flexible Float · CBE FX', 'CBE Overnight 27.25%'],
    KY: ['Jan–Dec', 'Mon–Fri', 'CIMA Ring-Fenced Custody', 'USD Pegged (0.833 KYD/USD)', 'SOFR ~4.50%'],
    BM: ['Jan–Dec', 'Mon–Fri', 'BDIC · BMD 25,000', 'USD Pegged (1:1 BMD/USD)', 'SOFR ~4.50%'],
    VG: ['Jan–Dec', 'Mon–Fri', 'BVI FSC Segregated Custody', 'Dollarized (USD Official)', 'SOFR ~4.50%']
  };

  // Countries observing Sun-Thu banking week
  const SUN_THU_BANKING = new Set([
    'SA', 'QA', 'KW', 'BH', 'OM', 'EG', 'IL', 'JO', 'IQ', 'YE', 'SY', 'LY', 'DZ', 'SD', 'BD', 'MV', 'PS', 'AF', 'IR'
  ]);

  window.VALMONT_EXTRA_TIER1 = EXTRA_TIER1;
  window.VALMONT_COUNTRY_FINANCE_META = COUNTRY_FINANCE_META;
  window.VALMONT_SUN_THU_BANKING = SUN_THU_BANKING;
})();
