/**
 * VALMONT PRIVATE — Financial System & Payment Methods Translations (PT / EN / ES)
 * Extends window.VALMONT_I18N with institutional banking, receivables, checkout,
 * and treasury dashboard terminology.
 */

(() => {
  const PLATFORM_I18N = {
    pt: {
      navPlatform: 'Sistema',
      navPortalBtn: 'Portal Financeiro',
      eyebrow: '05 · Sistema Financeiro & Recebimentos',
      title: 'Plataforma integrada de tesouraria e formas de recebimento.',
      intro: 'Centralize cobranças nacionais e internacionais, concilie recebíveis em tempo real e ofereça múltiplas formas de pagamento com a discrição e a governança de um banco privado.',
      methodsEyebrow: 'Arquitetura de Recebimentos',
      methodsTitle: 'Seis canais institucionais para liquidar com agilidade e controle.',
      methods: {
        pix: {
          name: 'PIX Institucional',
          badge: 'D+0 · 24/7',
          fee: '0,25%',
          desc: 'Liquidação instantânea com QR Code dinâmico, chave dedicada por mandato e conciliação automática via webhook.'
        },
        card: {
          name: 'Cartão Corporate & Link',
          badge: 'Até 12x · PCI-DSS',
          fee: '2,19%',
          desc: 'Links privativos com marca própria, tokenização de cartões Black/Corporate e aprovação com antifraude inteligente.'
        },
        boleto: {
          name: 'Boleto Registrado',
          badge: 'D+1 · Régua Auto',
          fee: 'R$ 3,90',
          desc: 'Emissão bancária registrada com baixa automática, notificações discretas de vencimento e integração contábil.'
        },
        swift: {
          name: 'Wire / SWIFT Internacional',
          badge: 'USD · EUR · CHF',
          fee: '0,65%',
          desc: 'Recebimentos cross-border via contas correspondentes em Zurique e Nova York com fechamento de câmbio integrado.'
        },
        recurring: {
          name: 'Recorrência & Débito',
          badge: 'Fee / Retainer',
          fee: '0,80%',
          desc: 'Cobrança recorrente programada para honorários de gestão, contratos empresariais e aportes periódicos.'
        },
        escrow: {
          name: 'Conta Escrow & M&A',
          badge: 'Custódia Protegida',
          fee: 'Sob consulta',
          desc: 'Contas garantia dedicadas para eventos societários, estruturações imobiliárias e liquidações condicionadas.'
        }
      },
      dashboard: {
        eyebrow: 'Protótipo Interativo · Valmont Treasury OS',
        title: 'Painel Financeiro & Central de Recebimentos',
        subtitle: 'Emita cobranças, gere PIX/Boleto/SWIFT, simule liquidações e acompanhe o fluxo de caixa em tempo real.',
        btnNewCharge: 'Nova Cobrança',
        btnExportCsv: 'Exportar CSV',
        btnResetDemo: 'Restaurar Demo',
        currencyLabel: 'Moeda de exibição',
        kpis: {
          balance: 'Saldo Consolidado',
          received: 'Recebimentos Liquidados',
          pending: 'A Receber / Em Trânsito',
          reconciliation: 'Taxa de Conciliação'
        },
        kpiHints: {
          balance: 'Disponível + liquidação programada',
          received: 'Conciliado automaticamente',
          pending: 'Aguardando liquidação',
          reconciliation: 'Recebíveis liquidados sobre o total'
        },
        charts: {
          cashflowTitle: 'Fluxo de Recebimentos (6 Meses)',
          cashflowSub: 'Evolução de entradas liquidadas e projetadas',
          mixTitle: 'Mix por Forma de Recebimento',
          mixSub: 'Distribuição do volume por canal'
        },
        ledger: {
          title: 'Livro de Recebimentos & Cobranças',
          searchPlaceholder: 'Buscar cliente, referência ou contrato...',
          filterStatusAll: 'Todos os status',
          filterMethodAll: 'Todas as formas',
          colRef: 'Referência / Cliente',
          colMethod: 'Forma de Recebimento',
          colDue: 'Vencimento',
          colAmount: 'Valor Líquido',
          colStatus: 'Status',
          colActions: 'Ações',
          empty: 'Nenhum lançamento encontrado para os filtros selecionados.',
          actionPay: 'Cobrar / Detalhes',
          actionReceipt: 'Comprovante',
          actionSettle: 'Liquidar',
          actionDelete: 'Remover'
        },
        status: {
          paid: 'Liquidado',
          pending: 'Pendente',
          processing: 'Em Análise'
        }
      },
      chargeModal: {
        eyebrow: 'Emissão de Recebível · Valmont Treasury',
        title: 'Nova Cobrança / Recebimento',
        clientLabel: 'Cliente / Pagador *',
        clientPlaceholder: 'Ex.: Holding Alvorada Participações',
        descLabel: 'Descrição / Contrato *',
        descPlaceholder: 'Ex.: Fee trimestral de gestão patrimonial',
        amountLabel: 'Valor bruto *',
        currencyLabel: 'Moeda *',
        methodLabel: 'Forma de recebimento *',
        dueLabel: 'Data de vencimento *',
        summaryGross: 'Valor Bruto',
        summaryFee: 'Taxa Estimada',
        summarySettlement: 'Prazo de Liquidação',
        summaryNet: 'Valor Líquido Estimado',
        submitBtn: 'Emitir Cobrança e Gerar Pagamento',
        validationError: 'Preencha todos os campos obrigatórios com um valor válido.'
      },
      checkoutModal: {
        eyebrowPaid: 'Comprovante de Liquidação',
        eyebrowOpen: 'Central de Recebimento Privada',
        refLabel: 'Referência',
        clientLabel: 'Pagador',
        dueLabel: 'Vencimento',
        methodLabel: 'Modalidade',
        grossLabel: 'Valor Bruto',
        feeLabel: 'Taxa Operacional',
        netLabel: 'Valor Líquido',
        pixTitle: 'PIX Copia e Cola (Liquidação Instantânea D+0)',
        pixNote: 'Escaneie o QR Code ou copie o código EMV abaixo para liquidar instantaneamente.',
        boletoTitle: 'Boleto Bancário Registrado (Linha Digitável)',
        boletoNote: 'Compensação automática em D+1 útil na conta Valmont Treasury.',
        cardTitle: 'Link Privativo de Cartão Corporate',
        cardInstallments: 'Simulação de parcelamento',
        cardNote: 'Link criptografado pronto para envio ao cliente com confirmação instantânea.',
        swiftTitle: 'Instruções de Wire / Transferência SWIFT',
        swiftNote: 'Informe o código de referência no campo Remittance Information para conciliação automática.',
        recurringTitle: 'Mandato de Cobrança Recorrente / Débito',
        recurringNote: 'Autorização ativa para liquidação mensal automática na data acordada.',
        escrowTitle: 'Conta Escrow / Custódia Condicionada',
        escrowNote: 'Recursos segregados sob custódia fiduciária até o cumprimento das cláusulas contratuais.',
        copyBtn: 'Copiar código',
        copiedBtn: 'Copiado!',
        simulateBtn: 'Confirmar Recebimento (Simular Liquidação)',
        printBtn: 'Imprimir / Salvar PDF',
        paidBanner: 'Recebimento liquidado e conciliado no saldo consolidado.'
      },
      toast: {
        created: 'Cobrança emitida com sucesso.',
        settled: 'Recebimento liquidado e conciliado no saldo.',
        deleted: 'Lançamento removido do livro.',
        exported: 'Extrato CSV exportado com sucesso.',
        reset: 'Dados demonstrativos restaurados.',
        copied: 'Copiado para a área de transferência.'
      }
    },

    en: {
      navPlatform: 'System',
      navPortalBtn: 'Client Portal',
      eyebrow: '05 · Financial System & Receivables',
      title: 'Integrated treasury platform and global payment methods.',
      intro: 'Centralize domestic and cross-border receivables, reconcile cash flows in real time, and offer institutional payment rails with Swiss private-banking discretion and governance.',
      methodsEyebrow: 'Receivables Architecture',
      methodsTitle: 'Six institutional channels to settle with speed and precision.',
      methods: {
        pix: {
          name: 'Institutional PIX',
          badge: 'T+0 · 24/7',
          fee: '0.25%',
          desc: 'Instant settlement via dynamic QR Code, dedicated mandate keys, and automated webhook reconciliation.'
        },
        card: {
          name: 'Corporate Card & Link',
          badge: 'Up to 12x · PCI-DSS',
          fee: '2.19%',
          desc: 'White-label private payment links, Black/Corporate card tokenization, and intelligent risk screening.'
        },
        boleto: {
          name: 'Registered Bank Slip',
          badge: 'T+1 · Auto Rules',
          fee: 'R$ 3.90',
          desc: 'Registered banking issuance with automated clearing, discreet maturity notices, and ledger sync.'
        },
        swift: {
          name: 'International Wire / SWIFT',
          badge: 'USD · EUR · CHF',
          fee: '0.65%',
          desc: 'Cross-border inflows through Zurich and New York correspondent accounts with integrated FX lock.'
        },
        recurring: {
          name: 'Recurring & Direct Debit',
          badge: 'Fee / Retainer',
          fee: '0.80%',
          desc: 'Scheduled recurring billing for advisory retainers, corporate contracts, and periodic capital calls.'
        },
        escrow: {
          name: 'Escrow & M&A Settlement',
          badge: 'Ring-Fenced Custody',
          fee: 'Bespoke',
          desc: 'Dedicated escrow accounts for corporate transactions, real estate closings, and conditional releases.'
        }
      },
      dashboard: {
        eyebrow: 'Interactive Prototype · Valmont Treasury OS',
        title: 'Financial Dashboard & Receivables Hub',
        subtitle: 'Issue invoices, generate PIX/Wire/Card checkouts, simulate settlements, and monitor cash flow live.',
        btnNewCharge: 'New Receivable',
        btnExportCsv: 'Export CSV',
        btnResetDemo: 'Reset Demo',
        currencyLabel: 'Display currency',
        kpis: {
          balance: 'Consolidated Balance',
          received: 'Settled Receivables',
          pending: 'Pending / In Transit',
          reconciliation: 'Reconciliation Rate'
        },
        kpiHints: {
          balance: 'Available + scheduled settlement',
          received: 'Automatically reconciled',
          pending: 'Awaiting settlement',
          reconciliation: 'Settled volume over total billed'
        },
        charts: {
          cashflowTitle: 'Receivables Cash Flow (6 Months)',
          cashflowSub: 'Settled and projected monthly inflows',
          mixTitle: 'Mix by Payment Method',
          mixSub: 'Volume distribution per channel'
        },
        ledger: {
          title: 'Receivables & Billing Ledger',
          searchPlaceholder: 'Search client, reference, or mandate...',
          filterStatusAll: 'All statuses',
          filterMethodAll: 'All methods',
          colRef: 'Reference / Client',
          colMethod: 'Payment Method',
          colDue: 'Due Date',
          colAmount: 'Net Amount',
          colStatus: 'Status',
          colActions: 'Actions',
          empty: 'No receivables match the selected filters.',
          actionPay: 'Checkout / View',
          actionReceipt: 'Receipt',
          actionSettle: 'Settle',
          actionDelete: 'Remove'
        },
        status: {
          paid: 'Settled',
          pending: 'Pending',
          processing: 'In Review'
        }
      },
      chargeModal: {
        eyebrow: 'Receivable Issuance · Valmont Treasury',
        title: 'New Invoice / Receivable',
        clientLabel: 'Client / Payer *',
        clientPlaceholder: 'e.g., Sterling Family Holdings',
        descLabel: 'Description / Mandate *',
        descPlaceholder: 'e.g., Quarterly wealth advisory retainer',
        amountLabel: 'Gross amount *',
        currencyLabel: 'Currency *',
        methodLabel: 'Payment method *',
        dueLabel: 'Due date *',
        summaryGross: 'Gross Amount',
        summaryFee: 'Estimated Fee',
        summarySettlement: 'Settlement Window',
        summaryNet: 'Estimated Net Proceeds',
        submitBtn: 'Issue Invoice & Generate Checkout',
        validationError: 'Please complete all required fields with a valid amount.'
      },
      checkoutModal: {
        eyebrowPaid: 'Settlement Receipt',
        eyebrowOpen: 'Private Payment Checkout',
        refLabel: 'Reference',
        clientLabel: 'Payer',
        dueLabel: 'Due Date',
        methodLabel: 'Method',
        grossLabel: 'Gross Amount',
        feeLabel: 'Processing Fee',
        netLabel: 'Net Amount',
        pixTitle: 'Instant PIX Payload (T+0 Settlement)',
        pixNote: 'Scan the QR Code or copy the EMV payload below for immediate settlement.',
        boletoTitle: 'Registered Bank Slip (Digitable Line)',
        boletoNote: 'Automated T+1 clearing directly into your Valmont Treasury account.',
        cardTitle: 'Private Corporate Card Link',
        cardInstallments: 'Installment preview',
        cardNote: 'Encrypted checkout link ready to share with instant authorization.',
        swiftTitle: 'International Wire / SWIFT Instructions',
        swiftNote: 'Include the reference code in Remittance Information for automated reconciliation.',
        recurringTitle: 'Recurring Mandate / Direct Debit',
        recurringNote: 'Active authorization for automated monthly settlement on the scheduled date.',
        escrowTitle: 'Escrow / Conditional Custody Account',
        escrowNote: 'Ring-fenced fiduciary custody pending fulfillment of closing conditions.',
        copyBtn: 'Copy details',
        copiedBtn: 'Copied!',
        simulateBtn: 'Confirm Payment (Simulate Settlement)',
        printBtn: 'Print / Save PDF',
        paidBanner: 'Payment settled and reconciled in your consolidated balance.'
      },
      toast: {
        created: 'Receivable issued successfully.',
        settled: 'Payment settled and reconciled.',
        deleted: 'Entry removed from ledger.',
        exported: 'CSV statement exported.',
        reset: 'Demo dataset restored.',
        copied: 'Copied to clipboard.'
      }
    },

    es: {
      navPlatform: 'Sistema',
      navPortalBtn: 'Portal Financiero',
      eyebrow: '05 · Sistema Financiero y Cobros',
      title: 'Plataforma integrada de tesorería y formas de cobro.',
      intro: 'Centralice cobros nacionales e internacionales, concilie ingresos en tiempo real y ofrezca múltiples medios de pago con la discreción y gobernanza de una banca privada.',
      methodsEyebrow: 'Arquitectura de Cobros',
      methodsTitle: 'Seis canales institucionales para liquidar con agilidad y control.',
      methods: {
        pix: {
          name: 'PIX Institucional',
          badge: 'D+0 · 24/7',
          fee: '0,25%',
          desc: 'Liquidación instantánea con código QR dinámico, clave dedicada por mandato y conciliación automática.'
        },
        card: {
          name: 'Tarjeta Corporate y Link',
          badge: 'Hasta 12x · PCI-DSS',
          fee: '2,19%',
          desc: 'Enlaces privados con marca propia, tokenización de tarjetas Black/Corporate y validación antifraude.'
        },
        boleto: {
          name: 'Boleto Registrado',
          badge: 'D+1 · Regla Auto',
          fee: 'R$ 3,90',
          desc: 'Emisión bancaria registrada con compensación automática, avisos discretos e integración contable.'
        },
        swift: {
          name: 'Wire / SWIFT Internacional',
          badge: 'USD · EUR · CHF',
          fee: '0,65%',
          desc: 'Cobros transfronterizos vía cuentas corresponsales en Zúrich y Nueva York con cierre cambiario integrado.'
        },
        recurring: {
          name: 'Recurrencia y Débito',
          badge: 'Fee / Retainer',
          fee: '0,80%',
          desc: 'Cobro recurrente programado para honorarios de gestión, contratos corporativos y aportes periódicos.'
        },
        escrow: {
          name: 'Cuenta Escrow y M&A',
          badge: 'Custodia Protegida',
          fee: 'A medida',
          desc: 'Cuentas en garantía para transacciones societarias, operaciones inmobiliarias y liberaciones condicionadas.'
        }
      },
      dashboard: {
        eyebrow: 'Prototipo Interactivo · Valmont Treasury OS',
        title: 'Panel Financiero y Central de Cobros',
        subtitle: 'Emita facturas, genere cobros locales/SWIFT/Tarjeta, simule liquidaciones y controle el flujo de caja en vivo.',
        btnNewCharge: 'Nuevo Cobro',
        btnExportCsv: 'Exportar CSV',
        btnResetDemo: 'Restaurar Demo',
        currencyLabel: 'Moneda de visualización',
        kpis: {
          balance: 'Saldo Consolidado',
          received: 'Cobros Liquidados',
          pending: 'Por Cobrar / En Tránsito',
          reconciliation: 'Tasa de Conciliación'
        },
        kpiHints: {
          balance: 'Disponible + liquidación programada',
          received: 'Conciliado automáticamente',
          pending: 'Pendiente de liquidación',
          reconciliation: 'Volumen liquidado sobre el total'
        },
        charts: {
          cashflowTitle: 'Flujo de Cobros (6 Meses)',
          cashflowSub: 'Evolución de ingresos liquidados y proyectados',
          mixTitle: 'Mix por Forma de Cobro',
          mixSub: 'Distribución del volumen por canal'
        },
        ledger: {
          title: 'Libro de Cobros y Facturación',
          searchPlaceholder: 'Buscar cliente, referencia o contrato...',
          filterStatusAll: 'Todos los estados',
          filterMethodAll: 'Todas las formas',
          colRef: 'Referencia / Cliente',
          colMethod: 'Forma de Cobro',
          colDue: 'Vencimiento',
          colAmount: 'Monto Neto',
          colStatus: 'Estado',
          colActions: 'Acciones',
          empty: 'No se encontraron registros para los filtros seleccionados.',
          actionPay: 'Cobrar / Ver',
          actionReceipt: 'Comprobante',
          actionSettle: 'Liquidar',
          actionDelete: 'Eliminar'
        },
        status: {
          paid: 'Liquidado',
          pending: 'Pendiente',
          processing: 'En Revisión'
        }
      },
      chargeModal: {
        eyebrow: 'Emisión de Cobro · Valmont Treasury',
        title: 'Nuevo Cobro / Factura',
        clientLabel: 'Cliente / Pagador *',
        clientPlaceholder: 'Ej.: Grupo Alvorada Inversiones',
        descLabel: 'Descripción / Contrato *',
        descPlaceholder: 'Ej.: Honorario trimestral de gestión patrimonial',
        amountLabel: 'Monto bruto *',
        currencyLabel: 'Moneda *',
        methodLabel: 'Forma de cobro *',
        dueLabel: 'Fecha de vencimiento *',
        summaryGross: 'Monto Bruto',
        summaryFee: 'Comisión Estimada',
        summarySettlement: 'Plazo de Liquidación',
        summaryNet: 'Monto Neto Estimado',
        submitBtn: 'Emitir Cobro y Generar Pago',
        validationError: 'Complete todos los campos obligatorios con un monto válido.'
      },
      checkoutModal: {
        eyebrowPaid: 'Comprobante de Liquidación',
        eyebrowOpen: 'Central de Cobro Privada',
        refLabel: 'Referencia',
        clientLabel: 'Pagador',
        dueLabel: 'Vencimiento',
        methodLabel: 'Modalidad',
        grossLabel: 'Monto Bruto',
        feeLabel: 'Comisión Operativa',
        netLabel: 'Monto Neto',
        pixTitle: 'PIX Copia y Pega (Liquidación Instantánea D+0)',
        pixNote: 'Escanee el código QR o copie el código EMV para liquidar al instante.',
        boletoTitle: 'Boleto Bancario Registrado (Línea Digital)',
        boletoNote: 'Compensación automática en D+1 hábil en la cuenta Valmont Treasury.',
        cardTitle: 'Enlace Privado de Tarjeta Corporate',
        cardInstallments: 'Simulación de cuotas',
        cardNote: 'Enlace cifrado listo para compartir con confirmación inmediata.',
        swiftTitle: 'Instrucciones de Wire / Transferencia SWIFT',
        swiftNote: 'Incluya el código de referencia en Remittance Information para conciliación automática.',
        recurringTitle: 'Mandato de Cobro Recurrente / Débito',
        recurringNote: 'Autorización activa para liquidación mensual automática en la fecha acordada.',
        escrowTitle: 'Cuenta Escrow / Custodia Condicionada',
        escrowNote: 'Fondos segregados en custodia fiduciaria hasta cumplir las condiciones del cierre.',
        copyBtn: 'Copiar código',
        copiedBtn: '¡Copiado!',
        simulateBtn: 'Confirmar Cobro (Simular Liquidación)',
        printBtn: 'Imprimir / Guardar PDF',
        paidBanner: 'Cobro liquidado y conciliado en el saldo consolidado.'
      },
      toast: {
        created: 'Cobro emitido con éxito.',
        settled: 'Cobro liquidado y conciliado.',
        deleted: 'Registro eliminado del libro.',
        exported: 'Extracto CSV exportado con éxito.',
        reset: 'Datos de demostración restaurados.',
        copied: 'Copiado al portapapeles.'
      }
    }
  };

  if (window.VALMONT_I18N) {
    ['pt', 'en', 'es'].forEach((lang) => {
      if (window.VALMONT_I18N[lang]) {
        window.VALMONT_I18N[lang].platform = PLATFORM_I18N[lang];
      }
    });
  }
})();
