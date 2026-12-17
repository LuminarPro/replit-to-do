# Caixa de Ferramentas Terapêuticas TOD

Base inicial da plataforma profissional para psicólogas que trabalham com crianças de 4 a 12 anos com Transtorno Opositivo Desafiador (TOD).

## Desenvolvimento

O repositório permanece conectado ao projeto Lovable. Alterações feitas e enviadas para `main` sincronizam com o projeto. O trabalho desta etapa foi feito diretamente pelo Git.

```sh
bun install
bun run dev
bun run build
bun run typecheck
```

## Arquitetura

- React, TypeScript, TanStack Start/Router e Vite.
- Páginas em `src/routes`, componentes compartilhados em `src/components` e estrutura oficial em `src/data`.
- O servidor protege os documentos do R2. O [acesso comercial](./ACESSO.md) depende de configuração explícita e vem desativado. A homologação mantém sessão própria.
- Artes públicas em `public/interface-art` são WebP de marca, capas e prévias reduzidas autorizadas. PDFs, guias completos e vídeos comerciais não fazem parte do bundle.

## Estado desta base

A interface apresenta a estrutura do produto e identifica materiais pendentes de revisão e liberação comercial. Os atalhos de situação são filtros de navegação, nunca recomendações clínicas. Não há diagnósticos, tratamentos automatizados ou registros de pacientes.

Consulte [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) para convenções, fontes oficiais e pendências.
