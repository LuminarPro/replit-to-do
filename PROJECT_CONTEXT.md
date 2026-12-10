# Contexto do projeto

## Produto e fonte de verdade

Plataforma profissional de recursos terapêuticos para psicólogas que trabalham com crianças de 4 a 12 anos com TOD. A fonte de dados é o catálogo oficial local `08_Integracao_Digital/Biblioteca_Digital/Catalogo/catalogo-recursos-v1.json`, o manifesto oficial de bônus e as decisões do CONTEXTO-MESTRE. Recursos não liberados continuam distintos de candidatos e materiais em produção.

## Arquitetura

- React + TypeScript + TanStack Start/Router + Vite.
- Rotas data-driven em `src/routes`; componentes compartilhados em `src/components`; dados estruturais e relações oficiais em `src/data`.
- Aplicação portátil, sem dependência de serviços pagos nesta fundação. A pasta do projeto está sincronizada pelo Git com o Lovable.
- Sem persistência de dados clínicos. Não adicionar conteúdo de pacientes a banco, armazenamento do navegador, analytics ou logs.

## Identidade e ativos

Paleta base: fundo creme, tipografia azul-marinho e coral contido. Frentes oficiais: Tolerância à frustração `#D6EBF6`; Raiva e regulação emocional `#FADDDC`; Oposição e flexibilidade `#DDF0DF`; Impulsividade e autorregulação `#FCEBC0`; Engajamento e vínculo `#E9DCF5`.

Usar WebP em `public/interface-art` para marca, hero, ilustrações das frentes, capas dos bônus e prévias autorizadas. Cada elemento deve manter proporção com object-fit contain. Não colocar PDFs, guias integrais, credenciais ou vídeos protegidos em assets públicos.

## Convenções e limites

- Todos os textos visíveis ao público em português brasileiro.
- Não transformar atalhos de navegação em recomendações clínicas.
- Não declarar materiais disponíveis sem confirmação no manifesto e aprovação correspondente.
- Não adicionar login, checkout, banco, funções administrativas ou registros de pacientes nesta etapa.
- Os modos digitais permanecem candidatos até revisão contra a versão aprovada e o guia profissional.
- Não usar arte genérica quando existir ativo oficial correspondente.

## Implementado nesta fundação

- Shell responsivo e rotas de Início, Recursos, Guias profissionais, Bônus e Demonstrações.
- Paleta e tipografia centralizadas em `src/styles.css`.
- Frentes, momentos, seis relações de situação e seis nomes oficiais de bônus no módulo central.
- Prévia de REC-01 com nome, frente, faixa etária, tipo e status pendente.
- Ativos WebP autorizados: marca, hero, cinco frentes, seis capas de bônus e prévia reduzida REC-01.

## Pendente

- Revisão visual renderizada nas larguras 1440, 1280, 1024, 768, 390 e 360 px.
- Catálogo e filtros completos com os 40 registros oficiais, depois da definição de quais metadados podem ser apresentados nesta versão.
- Experiências de recurso, PDFs, guias, arquivos de bônus e demonstrações após revisão e autorização.
- Autenticação, autorização de compras, entrega protegida e checkout são fases futuras; não há infraestrutura configurada.

## Build e validação

Com Bun: `bun run build` e `bun run typecheck`. Conferir ainda os fluxos de navegação e layouts em navegador nas larguras acima. Um build concluído não substitui a inspeção visual.

## Segurança e publicação

Nenhum segredo deve entrar no Git. Recursos comerciais completos exigem armazenamento privado e autorização no servidor. Esta base não implementa infraestrutura Cloudflare, checkout nem pagamento. Não publicar como produto comercial sem as aprovações e a proteção de ativos necessárias.

## Checkpoint

Base conectada à branch `main` do repositório `LuminarPro/replit-to-do`. Atualizar este contexto junto aos próximos checkpoints.