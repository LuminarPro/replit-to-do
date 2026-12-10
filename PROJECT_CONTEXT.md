# Contexto do projeto

## Produto e arquitetura
Biblioteca profissional de recursos terapêuticos para psicólogas que trabalham com crianças de 4 a 12 anos com TOD. Fonte de verdade: catálogo oficial, manifesto de bônus e CONTEXTO-MESTRE. React + TypeScript + TanStack Start/Router + Vite. Repositório `LuminarPro/replit-to-do`, branch `main`, preview Lovable. Não usar Replit nem prompts generativos Lovable. Sem banco, checkout, autenticação ou dados clínicos.

## Identidade visual
Tokens em `src/styles.css`: creme `#F7F4EC`, superfície `#FFFDF8`, navy `#20384B`, coral `#D77B69`; cinco cores terapêuticas oficiais. DM Sans e Newsreader. Sidebar desktop e drawer responsivo existentes.

## Catálogo e ativos
- `src/data/resources.ts`: 40 metadados oficiais; `src/data/toolbox.ts`: cinco frentes, seis atalhos de situação, momentos e seis bônus.
- `public/interface-art/resources/REC-01.webp` até `REC-40.webp`: composições de baixa resolução derivadas das miniaturas oficiais em WebP 480×304; total aprox. 406 KB. Originais permanecem locais.
- `public/interface-art/resources/manifest.json`: IDs, URLs e dimensões.
- `/recursos`: busca por nome, frente, objetivo, código e tipo; filtros combináveis por frente, idade, tipo e situação; contagem, chips removíveis e limpeza.
- A query `/recursos?recurso=REC-xx` abre detalhes com metadados e prévia reduzida. Nenhum PDF/viewer integral é público.
- `/guias-profissionais`: 40 associações recurso/guia com busca e filtro por frente; sem PDFs integrais.

## Relações ausentes e segurança
O catálogo não associa recursos individuais a Antes/Durante/Depois nem define modo de uso/preenchimento por recurso. Não inventar relações. Situações são atalhos de catálogo, nunca recomendações clínicas.
Arquivos integrais dependem de storage privado e autorização server-side não configurados. Não incluir PDFs, guias integrais, baralhos completos, vídeos protegidos, credenciais ou dados clínicos. Bônus e demonstrações seguem sujeitos a revisão. Não publicar comercialmente nem configurar serviço pago.

## Validação e checkpoint
Scripts: `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test`. A inspeção visual deve cobrir 1440, 1280, 1024, 768, 390 e 360 px. Não marcar build/test/visual como concluído sem execução e inspeção. Stage 03 parcial: prévias, catálogo filtrável, detalhe via query e biblioteca de guias associada. Commits aditivos; não reescrever histórico.