# Contexto do projeto

## Produto e fonte de verdade
Biblioteca profissional de recursos terapêuticos para psicólogas que trabalham com crianças de 4 a 12 anos com TOD. O catálogo oficial local, manifesto de bônus e CONTEXTO-MESTRE são as fontes de verdade. O acervo segue em preparação/revisão: metadados e prévias não significam liberação dos arquivos integrais.

## Arquitetura
- React + TypeScript + TanStack Start/Router + Vite; portátil e orientado a dados.
- Rotas em `src/routes`, componentes em `src/components`, metadados em `src/data`.
- Repositório `LuminarPro/replit-to-do`, branch `main`, conectado ao preview de desenvolvimento Lovable.
- Não usar Replit nem prompts de geração Lovable. Commit em `main` atualiza o editor/preview.
- Sem banco, checkout, autenticação ou coleta de dados clínicos nesta etapa.

## Sistema visual
Tokens CSS em `src/styles.css`: creme `#F7F4EC`, superfície `#FFFDF8`, navy `#20384B`, coral `#D77B69`; cores terapêuticas oficiais Tolerância `#D6EBF6`, Raiva `#FADDDC`, Oposição `#DDF0DF`, Impulsividade `#FCEBC0`, Engajamento `#E9DCF5`. DM Sans para controles e Newsreader para chamadas editoriais. Sidebar desktop e drawer responsivo existentes.

## Catálogo e prévias
- `src/data/resources.ts` mantém os 40 metadados oficiais.
- `src/data/toolbox.ts` mantém as cinco frentes, seis atalhos de situação, momentos e seis bônus.
- `public/interface-art/resources/REC-01.webp` a `REC-40.webp`: prévias em WebP 480×304, composições de baixa resolução feitas a partir de recortes das miniaturas oficiais. Fontes locais originais preservadas; não enviar arquivos integrais.
- `public/interface-art/resources/manifest.json` lista IDs, caminhos e dimensões.
- A rota `/recursos` filtra por texto/nome/objetivo, frente, idade, tipo e situação; situação são apenas atalhos de navegação.
- `/recursos/$resourceId` mostra metadados e prévia reduzida, sem viewer ou arquivo integral.
- `/guias-profissionais` lista 40 associações recurso/guia com busca e filtro por frente. Nenhum PDF de guia está público.
- Recursos e guias integrais dependem de acesso protegido futuro. Não exibir ações de download/uso funcional até integrar armazenamento e autorização.

## Relações que ainda faltam na fonte oficial
- O catálogo não associa cada recurso a Antes/Durante/Depois. A página não atribui resultados por momento e informa esse limite.
- Modo de uso e preenchimento ainda não têm mapeamento aprovado por recurso para filtros operacionais.
- Os arquivos integrais, autenticação e autorização server-side ainda não estão conectados.
- Bônus oficiais são listados pelas capas/nome; não prometer quantidade/conteúdo disponível sem fonte autorizada. Demonstrações e vídeos continuam sujeitos à aprovação.

## Segurança
Não incluir PDFs, guias integrais, baralhos completos, vídeos protegidos, credenciais ou dados clínicos no frontend/repositório. Não guardar conteúdo de pacientes. Não publicar como produto comercial nem configurar infraestrutura paga sem autorização.

## Validação
Scripts: `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test`. A inspeção visual real deve conferir preview Lovable nos breakpoints 1440, 1280, 1024, 768, 390 e 360 px. Não marcar como testado até executar e inspecionar.

## Checkpoint
Stage 03 parcial: catálogo com prévias reais reduzidas, filtros disponíveis no metadado, detalhe com limitações explícitas e biblioteca de guias associada a recursos. Commit de checkpoint mantém histórico aditivo; não reescrever commits existentes.
