/**
 * VALMONT PRIVATE — Payroll Lending (Consignação) & Equities Desk Translations (PT / EN / ES)
 * Extends window.VALMONT_I18N with INSS/SIAPE/eConsignado/Portability (CMN 5.057)
 * and B3/Global Equities, Home Broker, Dividends, and Benchmark analytics copy.
 */

(() => {
  const MODULES_I18N = {
    pt: {
      tabs: {
        treasury: 'Tesouraria & Recebimentos',
        consignado: 'Crédito & Consignação',
        equities: 'Ações & Investimentos'
      },
      consignado: {
        eyebrow: 'Averbação Digital · INSS · SIAPE · eConsignado CLT · Lombard',
        title: 'Simulador de Margem, Consignação & Portabilidade',
        subtitle: 'Cálculo em tempo real de margem consignável, IOF, CET (Custo Efetivo Total — BACEN) e economia de portabilidade sob a Resolução CMN nº 5.057 / Open Finance.',
        kpis: {
          marginTotal: 'Margem Consignável Livre',
          activeVolume: 'Carteira Averbada Ativa',
          avgRate: 'Taxa Média Mensal',
          portabilitySavings: 'Economia em Portabilidade'
        },
        formTitle: 'Simular Operação / Nova Averbação',
        convLabel: 'Convênio / Modalidade *',
        convenios: {
          inss: 'INSS (Dataprev · Teto CNPS · Margem 35%+10%)',
          siape: 'Servidor Público Federal (SIAPE / SOUGOV)',
          econsignado: 'eConsignado Privado CLT (eSocial / FGTS Digital)',
          lombard: 'Crédito Lombard (Garantia de Ativos / Private)'
        },
        incomeLabel: 'Renda / Benefício Líquido Mensal (R$) *',
        committedLabel: 'Parcelas Consignadas Atuais (R$)',
        amountLabel: 'Valor Desejado (R$) *',
        termLabel: 'Prazo (Meses) *',
        currentRateLabel: 'Taxa Atual p/ Portabilidade (% a.m.)',
        clientLabel: 'Titular / Beneficiário *',
        clientPlaceholder: 'Ex.: Roberto Almeida Nogueira',
        summary: {
          installment: 'Parcela Mensal Estimada',
          rateMonth: 'Taxa Nominal Valmont',
          cetYear: 'CET Anual (BACEN)',
          iof: 'IOF Regulatório Est.',
          marginStatus: 'Status da Margem',
          portEconomy: 'Economia na Portabilidade'
        },
        marginOk: 'Dentro da Margem Legal',
        marginExceeded: 'Acima da Margem Consignável',
        btnRegister: 'Averbar Contrato no Sistema',
        btnPortability: 'Simular Portabilidade (CMN 5.057)',
        ledgerTitle: 'Contratos Averbados & Esteira de Portabilidade',
        colContract: 'Contrato / Titular',
        colConvenio: 'Convênio / Canal',
        colInstallment: 'Parcela / Prazo',
        colCet: 'Taxa / CET a.a.',
        colBalance: 'Saldo Devedor',
        colStatus: 'Averbação',
        colActions: 'Ações',
        status: {
          averbado: 'Averbado',
          portabilidade: 'Em Portabilidade',
          quitado: 'Liquidado'
        },
        actionSettle: 'Quitar',
        actionDone: 'Liquidado',
        toastCreated: 'Contrato consignado averbado e registrado na auditoria.',
        toastPortability: 'Solicitação de portabilidade (CMN 5.057 / Open Finance) iniciada.',
        toastSettled: 'Contrato consignado liquidado antecipadamente com desconto de juros.',
        validationError: 'Informe o titular, renda e valor dentro da margem consignável permitida.'
      },
      equities: {
        eyebrow: 'B3 · NYSE · NASDAQ · Benchmarks & Proventos',
        title: 'Mesa de Ações, Carteira Global & Dividendos',
        subtitle: 'Acompanhe posições em tempo real, compare rentabilidade com Ibovespa, CDI e S&P 500, execute ordens com cálculo automático de preço médio e gerencie dividendos.',
        kpis: {
          portfolioValue: 'Patrimônio em Ações & ETFs',
          totalPnl: 'Resultado Acumulado (P&L)',
          annualDividends: 'Dividendos Projetados (12M)',
          avgYield: 'Dividend Yield Médio'
        },
        chartTitle: 'Rentabilidade Comparativa (12 Meses)',
        chartSub: 'Carteira Valmont vs. Ibovespa, CDI e S&P 500',
        orderTitle: 'Boleta Executiva (Compra / Venda)',
        orderSub: 'Ordem com checagem de Suitability (CVM / MiFID II) e recálculo de preço médio',
        sideBuy: 'Compra',
        sideSell: 'Venda',
        tickerLabel: 'Ativo (B3 / Global) *',
        qtyLabel: 'Quantidade *',
        priceLabel: 'Preço Unitário',
        totalLabel: 'Volume Total + Emolumentos',
        btnExecute: 'Executar Ordem na Carteira',
        holdingsTitle: 'Posições em Carteira (B3 & Global)',
        colAsset: 'Ativo / Mercado',
        colQty: 'Qtd.',
        colAvgPrice: 'Preço Médio',
        colLastPrice: 'Cotação Atual',
        colPosition: 'Posição Total',
        colPnl: 'Retorno (P&L)',
        colDy: 'DY 12M',
        dividendsTitle: 'Agenda de Dividendos & JCP Provisionados',
        dividendsSub: 'Proventos anunciados prontos para crédito em conta tesouraria',
        btnCreditDividends: 'Creditar Proventos na Tesouraria',
        toastOrderBuy: 'Ordem de compra executada e preço médio atualizado.',
        toastOrderSell: 'Ordem de venda executada e registrada na auditoria.',
        toastSellError: 'Quantidade insuficiente em carteira para venda.',
        toastDivCredited: 'Proventos creditados no fluxo da Tesouraria Valmont.'
      }
    },

    en: {
      tabs: {
        treasury: 'Treasury & Receivables',
        consignado: 'Payroll Credit & Lombard',
        equities: 'Equities & Portfolio'
      },
      consignado: {
        eyebrow: 'Digital Payroll Clearing · INSS · SIAPE · eConsignado · Lombard',
        title: 'Margin Calculator, Payroll Lending & Portability',
        subtitle: 'Real-time consignable margin verification, IOF tax, APR/CET disclosure (BACEN), and credit portability savings under CMN Resolution 5,057 / Open Finance.',
        kpis: {
          marginTotal: 'Available Consignable Margin',
          activeVolume: 'Active Originated Portfolio',
          avgRate: 'Average Monthly Rate',
          portabilitySavings: 'Portability Savings'
        },
        formTitle: 'Simulate Facility / New Origination',
        convLabel: 'Facility / Payroll Channel *',
        convenios: {
          inss: 'INSS Pensioners (Dataprev · CNPS Cap · 35%+10%)',
          siape: 'Federal Civil Servants (SIAPE / SOUGOV)',
          econsignado: 'Private Payroll eConsignado (eSocial / FGTS Digital)',
          lombard: 'Lombard Credit (Asset-Backed Private Banking)'
        },
        incomeLabel: 'Monthly Net Income / Benefit (R$) *',
        committedLabel: 'Existing Payroll Installments (R$)',
        amountLabel: 'Requested Principal (R$) *',
        termLabel: 'Tenor (Months) *',
        currentRateLabel: 'Current Rate for Portability (% mo.)',
        clientLabel: 'Borrower / Principal *',
        clientPlaceholder: 'e.g., Robert Sterling',
        summary: {
          installment: 'Estimated Monthly Payment',
          rateMonth: 'Valmont Monthly Rate',
          cetYear: 'Annual CET / APR',
          iof: 'Estimated Regulatory IOF',
          marginStatus: 'Margin Compliance',
          portEconomy: 'Total Portability Savings'
        },
        marginOk: 'Within Statutory Margin',
        marginExceeded: 'Exceeds Consignable Margin',
        btnRegister: 'Originate & Register Contract',
        btnPortability: 'Request Portability (CMN 5.057)',
        ledgerTitle: 'Originated Contracts & Portability Pipeline',
        colContract: 'Contract / Borrower',
        colConvenio: 'Channel / Facility',
        colInstallment: 'Payment / Tenor',
        colCet: 'Rate / Annual CET',
        colBalance: 'Outstanding Balance',
        colStatus: 'Status',
        colActions: 'Actions',
        status: {
          averbado: 'Active / Cleared',
          portabilidade: 'In Portability',
          quitado: 'Settled'
        },
        actionSettle: 'Pay Off',
        actionDone: 'Settled',
        toastCreated: 'Payroll credit contract originated and logged to audit trail.',
        toastPortability: 'Open Finance portability request (CMN 5.057) initiated.',
        toastSettled: 'Contract settled early with statutory interest rebate.',
        validationError: 'Please provide borrower, income, and principal within legal margin limits.'
      },
      equities: {
        eyebrow: 'B3 · NYSE · NASDAQ · Benchmarks & Dividends',
        title: 'Equities Desk, Global Portfolio & Dividends',
        subtitle: 'Track holdings live, benchmark returns against Ibovespa, CDI, and S&P 500, execute orders with automated average-cost tracking, and manage dividend inflows.',
        kpis: {
          portfolioValue: 'Equities & ETFs Value',
          totalPnl: 'Cumulative Return (P&L)',
          annualDividends: 'Projected Dividends (12M)',
          avgYield: 'Weighted Dividend Yield'
        },
        chartTitle: 'Benchmark Performance (12 Months)',
        chartSub: 'Valmont Portfolio vs. Ibovespa, CDI, and S&P 500',
        orderTitle: 'Executive Order Ticket (Buy / Sell)',
        orderSub: 'Order routing with CVM / MiFID II suitability check and average-cost update',
        sideBuy: 'Buy',
        sideSell: 'Sell',
        tickerLabel: 'Security (B3 / Global) *',
        qtyLabel: 'Quantity *',
        priceLabel: 'Unit Price',
        totalLabel: 'Gross Order + Exchange Fees',
        btnExecute: 'Execute Portfolio Order',
        holdingsTitle: 'Portfolio Holdings (B3 & Global)',
        colAsset: 'Security / Exchange',
        colQty: 'Qty',
        colAvgPrice: 'Avg. Cost',
        colLastPrice: 'Last Price',
        colPosition: 'Market Value',
        colPnl: 'Return (P&L)',
        colDy: '12M DY',
        dividendsTitle: 'Upcoming Dividends & Interest on Equity',
        dividendsSub: 'Declared distributions ready to credit into Treasury balance',
        btnCreditDividends: 'Credit Dividends to Treasury',
        toastOrderBuy: 'Buy order filled and average cost recalculated.',
        toastOrderSell: 'Sell order filled and recorded in audit trail.',
        toastSellError: 'Insufficient shares held to execute sell order.',
        toastDivCredited: 'Declared dividends credited to Valmont Treasury.'
      }
    },

    es: {
      tabs: {
        treasury: 'Tesorería y Cobros',
        consignado: 'Crédito y Consignación',
        equities: 'Acciones e Inversiones'
      },
      consignado: {
        eyebrow: 'Descuento en Nómina · INSS · SIAPE · eConsignado · Lombard',
        title: 'Simulador de Margen, Consignación y Portabilidad',
        subtitle: 'Cálculo en vivo de margen consignable, IOF, CET anual (BACEN) y ahorro por portabilidad bajo la Resolución CMN 5.057 / Open Finance.',
        kpis: {
          marginTotal: 'Margen Consignable Disponible',
          activeVolume: 'Cartera Consignada Activa',
          avgRate: 'Tasa Media Mensual',
          portabilitySavings: 'Ahorro en Portabilidad'
        },
        formTitle: 'Simular Operación / Nuevo Contrato',
        convLabel: 'Convenio / Modalidad *',
        convenios: {
          inss: 'INSS Jubilados (Dataprev · Tope CNPS · 35%+10%)',
          siape: 'Funcionarios Públicos (SIAPE / SOUGOV)',
          econsignado: 'eConsignado Privado CLT (eSocial / FGTS Digital)',
          lombard: 'Crédito Lombard (Garantía de Activos / Private)'
        },
        incomeLabel: 'Ingreso / Beneficio Neto Mensual (R$) *',
        committedLabel: 'Cuotas Consignadas Actuales (R$)',
        amountLabel: 'Monto Solicitado (R$) *',
        termLabel: 'Plazo (Meses) *',
        currentRateLabel: 'Tasa Actual p/ Portabilidad (% mes)',
        clientLabel: 'Titular / Beneficiario *',
        clientPlaceholder: 'Ej.: Alejandro Mendoza',
        summary: {
          installment: 'Cuota Mensual Estimada',
          rateMonth: 'Tasa Mensual Valmont',
          cetYear: 'CET Anual (BACEN)',
          iof: 'IOF Regulatorio Est.',
          marginStatus: 'Estado del Margen',
          portEconomy: 'Ahorro en Portabilidad'
        },
        marginOk: 'Dentro del Margen Legal',
        marginExceeded: 'Supera el Margen Consignable',
        btnRegister: 'Registrar Contrato Consignado',
        btnPortability: 'Simular Portabilidad (CMN 5.057)',
        ledgerTitle: 'Contratos Consignados y Portabilidad',
        colContract: 'Contrato / Titular',
        colConvenio: 'Convenio / Canal',
        colInstallment: 'Cuota / Plazo',
        colCet: 'Tasa / CET Anual',
        colBalance: 'Saldo Pendiente',
        colStatus: 'Estado',
        colActions: 'Acciones',
        status: {
          averbado: 'Vigente',
          portabilidade: 'En Portabilidad',
          quitado: 'Liquidado'
        },
        actionSettle: 'Liquidar',
        actionDone: 'Liquidado',
        toastCreated: 'Contrato consignado registrado en la bitácora de auditoría.',
        toastPortability: 'Solicitud de portabilidad (CMN 5.057 / Open Finance) iniciada.',
        toastSettled: 'Contrato liquidado anticipadamente con descuento de intereses.',
        validationError: 'Ingrese titular, ingreso y monto dentro del margen consignable.'
      },
      equities: {
        eyebrow: 'B3 · NYSE · NASDAQ · Benchmarks y Dividendos',
        title: 'Mesa de Acciones, Cartera Global y Dividendos',
        subtitle: 'Monitoree posiciones en vivo, compare rentabilidad frente a Ibovespa, CDI y S&P 500, ejecute órdenes con precio promedio automático y gestione dividendos.',
        kpis: {
          portfolioValue: 'Patrimonio en Acciones y ETFs',
          totalPnl: 'Resultado Acumulado (P&L)',
          annualDividends: 'Dividendos Proyectados (12M)',
          avgYield: 'Dividend Yield Promedio'
        },
        chartTitle: 'Rentabilidad Comparativa (12 Meses)',
        chartSub: 'Cartera Valmont vs. Ibovespa, CDI y S&P 500',
        orderTitle: 'Boleta Ejecutiva (Compra / Venta)',
        orderSub: 'Orden con control de idoneidad (CVM / MiFID II) y precio promedio automático',
        sideBuy: 'Compra',
        sideSell: 'Venta',
        tickerLabel: 'Activo (B3 / Global) *',
        qtyLabel: 'Cantidad *',
        priceLabel: 'Precio Unitario',
        totalLabel: 'Volumen Total + Comisiones',
        btnExecute: 'Ejecutar Orden en Cartera',
        holdingsTitle: 'Posiciones en Cartera (B3 y Global)',
        colAsset: 'Activo / Mercado',
        colQty: 'Cant.',
        colAvgPrice: 'Precio Medio',
        colLastPrice: 'Cotización',
        colPosition: 'Posición Total',
        colPnl: 'Retorno (P&L)',
        colDy: 'DY 12M',
        dividendsTitle: 'Agenda de Dividendos y JCP Declarados',
        dividendsSub: 'Distribuciones listas para acreditarse en la Tesorería',
        btnCreditDividends: 'Acreditar Dividendos en Tesorería',
        toastOrderBuy: 'Orden de compra ejecutada y precio promedio actualizado.',
        toastOrderSell: 'Orden de venta ejecutada y registrada en auditoría.',
        toastSellError: 'Cantidad insuficiente en cartera para ejecutar la venta.',
        toastDivCredited: 'Dividendos acreditados en el flujo de Tesorería.'
      }
    }
  };

  if (window.VALMONT_I18N) {
    ['pt', 'en', 'es'].forEach((lang) => {
      if (window.VALMONT_I18N[lang]) {
        window.VALMONT_I18N[lang].modules = MODULES_I18N[lang];
      }
    });
  }
})();
