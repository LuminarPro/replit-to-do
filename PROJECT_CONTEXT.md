# Contexto do projeto

## Produto e fonte de verdade
Plataforma profissional de recursos terapêuticos para psicólogas que trabalham com crianças de 4 a 12 anos com TOD. Catálogo oficial local, manifesto de bônus e CONTEXTO-MESTRE são fontes de verdade. Metadados já no repo refletem estrutura autorizada; recursos e modos permanecem sujeitos a aprovação.

## Arquitetura
- React + TypeScript + TanStack Start/Router + Vite; aplicação portátil e data-driven.
- Rotas em `src/routes`, componentes compartilhados em `src/components`, dados em `src/data`.
- Repo `LuminarPro/replit-to-do`, branch `main`, conectado ao projeto Lovable “Replit To-Do” (preview de desenvolvimento).
- Sem banco, checkout, autenticação ou fluxo de dados clínicos nesta fundação.

## Sistema visual (Stage 02)
Tokens CSS centralizados em `src/styles.css`: creme `#F7F4EC`, superfície `#FFFDF8`, navy `#20384B`, coral `#D77B69` (hover/acento escuro `#A94F45`), foco visível de 3 px, raios e sombras discretos, espaçamento fluido e breakpoint de sidebar em 1024 px. Cores oficiais: Tolerância `#D6EBF6`, Raiva `#FADDDC`, Oposição `#DDF0DF`, Impulsividade `#FCEBC0`, Engajamento `#E9DCF5`.
Tipografia: DM Sans para interface e Newsreader para chamadas editoriais. No repo são carregadas por Google Fonts; fallback local/system configurado. Para retirar dependência externa, fontes locais licenciadas devem ser adicionadas após confirmação de licença.

## Ativos
Usar WebP em `public/interface-art`; marca aberta, hero, cinco ilustrações oficiais, capas B01–B06 e preview reduzido REC-01. Imagens com dimensões/aspect ratios explícitos, object-fit contain e lazy loading abaixo da dobra. Não incluir PDFs, guias integrais, credenciais, vídeos protegidos ou coleções completas em assets públicos.

## Componentes e convenções
- Moldura: `SiteHeader` (sidebar desktop e navegação móvel recolhível), `Brand`, `SiteFooter`.
- Primitivos: `PageContainer`, `ContentSection`, `ResponsiveGrid`, `SidebarLayout`, `DetailLayout`, `WorkspaceLayout`, `SectionHeader`, estados vazio/carregamento/erro.
- Conteúdo: `ResourceCard` só usa preview autorizado de REC-01; demais mídias recebem estado textual de preparação. `GuideCard`, `DemonstrationCard`, `FrontCard` (contagem derivada dos metadados), `BonusCard`.
- Inputs: `SearchInput`, `FilterChip`, `FilterDrawer`; comportamento do catálogo completo será finalizado na fase de catálogo.
- Rota interna `/design-system/preview` é restrita ao modo dev, sem link na navegação de clientes.
- Todo texto público em pt-BR; botões e affordances devem ter função real antes de parecerem ações disponíveis; evitar recomendações clínicas e dados de pacientes.

## Implementado e pendente
Implementado Stage 01: rotas base, relações de navegação oficiais, marca/hero/ilustrações/capas/preview REC-01 em WebP, estados de produção.
Implementado Stage 02: tokens exatos, shell lateral responsivo, componentes reutilizáveis e página interna para inspeção.
Pendente: revisar visivelmente em 1440, 1280, 1024, 768, 390 e 360 px; validar teclado/drawer; completar filtros reais, catálogo e detalhe nas fases próprias; verificar licenças para auto-hospedar fontes.

## Validação
Scripts existentes: `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test`. Executar na cópia local/Replit vinculada antes de considerar o checkpoint validado. Build não substitui inspeção visual.

## Segurança e publicação
Nenhum segredo deve entrar no Git. Assets comerciais integrais exigem armazenamento privado e autorização server-side. Não publicar como produto comercial sem aprovações e proteção adequada.

## Checkpoint
Stage 02 proposto no branch `main`. Marcar “testado” apenas após typecheck/build e inspeção real no preview Lovable; o commit Git é reversível via novo commit.
