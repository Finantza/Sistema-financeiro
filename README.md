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
6. **Insights & Mercado Financeiro (`#insights`)** — Área editorial com filtro por categoria e leitor completo de análises de mercado em modal.
7. **Contato Exclusivo (`#contato`)** — Formulário funcional com validação, máscara de telefone brasileiro, protocolo de confirmação e integração direta com WhatsApp.

## Execução Local

Como o projeto utiliza HTML5, CSS3 e JavaScript ES6 puros (zero dependências externas de build), basta abrir `index.html` diretamente ou servir a pasta com qualquer servidor estático:

```bash
npx serve .
```
