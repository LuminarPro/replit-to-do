# Caixa de Ferramentas Terapêuticas TOD

Plataforma de membros para psicólogas, com catálogo de 40 recursos e 40 guias profissionais, filtros por frente e critérios do material, além do bônus interativo Desafio Freio Rápido.

## Acesso e entrega

- O acesso comercial à biblioteca é concedido ao Plano Completo após pagamento aprovado pela Wiapy. O Plano Básico mantém sua entrega independente em e-book.
- A autenticação usa código de e-mail. Compras e sessões são verificadas no D1; PDFs e guias são entregues pelo bucket privado R2 em rotas protegidas.
- Os outros cinco bônus estão cadastrados no catálogo, mas não têm conteúdo acessível nesta plataforma no estado verificado em 18/12/2026.
- Não inclua PDFs integrais, segredos, dados de pagamento ou dados clínicos no bundle público ou no repositório.

## Desenvolvimento

O repositório `LuminarPro/replit-to-do` está conectado ao projeto Lovable. Commits enviados para `main` sincronizam com o editor e disparam o build do Worker `caixatod` na Cloudflare.

```sh
bun install
bun run dev
bun run build
bun run typecheck
bun run lint
bun run test
```

## Arquitetura

- React, TypeScript, TanStack Start/Router e Vite.
- Páginas em `src/routes`, componentes compartilhados em `src/components` e dados do catálogo em `src/data`.
- `src/access` processa autenticação comercial e eventos Wiapy; `src/server.ts` protege páginas e documentos. D1 mantém compras, permissões e sessões; R2 guarda os documentos privados.
- Artes públicas em `public/interface-art` são marcas, capas e prévias reduzidas, nunca documentos integrais.
- Atalhos de situação servem para navegar pelo catálogo, não como recomendações clínicas.

## Estado verificado

Fonte revisada: branch `main` e Worker `caixatod`, versão 80, em 18/12/2026. Essa versão foi conferida antes desta atualização. A lista de bônus e o código do app indicam que o Desafio Freio Rápido é o único bônus acessível nesta área; os outros cinco ainda não possuem experiência ou documento ligado a eles. A condição comercial do Plano Básico e as configurações de Wiapy, Brevo, D1 e R2 dependem dos respectivos painéis externos e não são redefinidas por este README.
