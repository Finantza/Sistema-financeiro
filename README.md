# Valmont Private — Website Institucional de Alto Padrão

Website institucional premium desenvolvido para o mercado financeiro de alto padrão (*Wealth Management*, *Multi-Family Office* e *Strategic Advisory*), voltado para investidores de alto patrimônio, empresários, executivos e grupos familiares.

## Identidade & Arquitetura

- **Paleta de Cores:** Preto profundo (`#05070B`), azul-marinho arquitetônico (`#09101E`), grafite (`#141923`), dourado champagne discreto (`#C5A467`), marfim editorial (`#F6F4EF`) e branco puro (`#FFFFFF`).
- **Tipografia:** `Cormorant Garamond` (títulos editoriais serifados) combinada com `Plus Jakarta Sans` (interface de precisão suíça).
- **Sistema Multilíngue (PT / EN / ES):** Troca instantânea de idioma no cabeçalho e menu mobile via `js/i18n.js`, com persistência em `localStorage`, suporte a parâmetro de URL (`?lang=pt`, `?lang=en`, `?lang=es`), tradução integral de textos, modais executivos, artigos, validação de formulário e mensagens pré-preenchidas de WhatsApp.
- **Fotografia Autoral:** Imagens arquitetônicas e executivas coesas armazenadas localmente em `assets/images/`.

## Estrutura das Seções

1. **Hero Section (`#inicio`)** — Abertura cinematográfica em tela cheia com fotografia de arquitetura corporativa, frase principal, CTAs e presença internacional.
2. **Sobre Nós (`#sobre`)** — Apresentação institucional em fundo claro de alto contraste editorial, manifesto da marca e indicadores animados.
3. **Nossas Soluções (`#solucoes`)** — 6 cards interativos (*Gestão Patrimonial*, *Planejamento Financeiro Estratégico*, *Consultoria Empresarial*, *Estratégias de Investimento*, *Estruturação de Negócios* e *Inteligência de Mercado*) com dossiês executivos em modal.
4. **Nossa Filosofia (`#filosofia`)** — Os cinco pilares inegociáveis (*Visão de longo prazo*, *Excelência estratégica*, *Confidencialidade*, *Relacionamentos de alto nível* e *Crescimento sustentável*).
5. **Diferenciais (`#diferenciais`)** — Seção visual destacando atendimento personalizado, visão integrada, arquitetura independente e excelência no relacionamento.
6. **Sistema Financeiro & Formas de Recebimento (`#sistema`)** — Protótipo interativo completo (*Valmont Treasury OS*) com 6 modalidades institucionais de recebimento (**PIX Institucional D+0**, **Cartão Corporate & Link Privado**, **Boleto Registrado**, **Wire / SWIFT Internacional**, **Recorrência & Débito** e **Conta Escrow & M&A**), painel financeiro multimoeda (`BRL` / `USD` / `EUR`), KPIs em tempo real, gráfico SVG de fluxo de caixa, mix por canal, identificação **KYC (`CPF / CNPJ / Tax ID`)** e **jurisdição fiscal (`CRS / FATCA`)**, **ISO 20022 EndToEndId**, triagem automática **PLD/AML (`FATF / COAF`)**, cálculo transparente de **taxa + IOF cambial (`Lei 14.286/2021` / `MiFID II`)**, **Autenticação Forte (`PSD2 SCA`)** na liquidação, **Trilha de Auditoria (`DORA / Basel III`)**, recibo imprimível/PDF e exportação CSV regulatória.
7. **Governança Regulatória & Leis Financeiras Mundiais (`#compliance`)** — Matriz interativa filtrável por jurisdição (**Padrões Globais**, **Brasil BACEN/CVM/COAF**, **Europa & Suíça PSD2/DORA/MiFID II/GDPR/FINMA** e **Estados Unidos FATCA/BSA/OFAC**), consentimento expresso **LGPD/GDPR** no contato, banner de privacidade e modais institucionais de Política de Privacidade, PLD/AML e Divulgação Regulatória.
8. **Insights & Mercado Financeiro (`#insights`)** — Área editorial com filtro por categoria e leitor completo de análises de mercado em modal.
9. **Contato Exclusivo (`#contato`)** — Formulário funcional com validação, consentimento LGPD/GDPR, máscara de telefone brasileiro, protocolo de confirmação e integração direta com WhatsApp.

## Publicação no GitHub Pages

O protótipo está 100% configurado para deploy no GitHub Pages em:
`https://finantza.github.io/Sistema-financeiro/`

Arquivos de infraestrutura incluídos:
- `.nojekyll` — serve os arquivos estáticos diretamente sem processamento Jekyll.
- `.github/workflows/deploy-pages.yml` — workflow automático do GitHub Actions disparado a cada push na branch `main`.
- `404.html`, `robots.txt` e `sitemap.xml` — página de erro institucional, rastreamento e mapa multilíngue (`hreflang`).
- Todos os caminhos de CSS, JS e imagens são relativos para funcionamento perfeito no subdiretório `/Sistema-financeiro/`.

### Como publicar

1. Envie as alterações para a branch `main`:
   ```bash
   git add .
   git commit -m "feat: website institucional multilíngue Valmont Private"
   git push origin main
   ```
2. No GitHub, acesse **Settings → Pages → Build and deployment → Source** e selecione **GitHub Actions** (recomendado) ou **Deploy from a branch (`main` / `/ (root)`)**.
3. Links diretos por idioma após a publicação:
   - Português: `https://finantza.github.io/Sistema-financeiro/?lang=pt`
   - English: `https://finantza.github.io/Sistema-financeiro/?lang=en`
   - Español: `https://finantza.github.io/Sistema-financeiro/?lang=es`

## Execução Local

Como o projeto utiliza HTML5, CSS3 e JavaScript ES6 puros (zero dependências externas de build), basta abrir `index.html` diretamente ou servir a pasta com qualquer servidor estático:

```bash
npx serve .
```
