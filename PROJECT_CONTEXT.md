# Contexto do projeto

## Produto e arquitetura
Biblioteca profissional para psicólogas que trabalham com crianças de 4 a 12 anos com TOD. Fonte de verdade: catálogo oficial e manifesto de bônus. React + TypeScript + TanStack Start/Router + Vite. Repositório `LuminarPro/replit-to-do`, branch `main`, conectado ao Lovable. O acesso comercial usa Wiapy, autenticação por código, D1 para compras/sessões e R2 privado para PDFs e guias. Não coletar dados clínicos nem automatizar recomendações.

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
PDFs e guias integrais são entregues pelo bucket privado R2 após verificação de sessão e permissão no D1. O Plano Completo concede acesso à biblioteca atual; o Plano Básico tem entrega independente. O Desafio Freio Rápido é o único bônus acessível nesta plataforma no estado verificado em 18/12/2026; os outros cinco bônus estão apenas listados e não têm conteúdo vinculado aqui. Nunca incluir PDFs, guias integrais, credenciais ou dados clínicos em assets públicos.

## Validação e checkpoint
Scripts: `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test`. A inspeção visual deve cobrir 1440, 1280, 1024, 768, 390 e 360 px. Não marcar build/test/visual como concluído sem execução e inspeção. A área de membros, filtros, guias e acesso pós-compra já estão publicados. O B06 tem experiência interativa própria; B01–B05 ainda não têm documentos ou experiências ligados nesta plataforma. Commits aditivos; não reescrever histórico.

## Aprovação e integração das revisões (10/12/2026)
- A proprietária aprovou as versões candidatas de REC-02, REC-03, REC-04, REC-07, REC-10, REC-11, REC-12, REC-15 e REC-26.
- Os nove PDFs de recurso foram substituídos nos diretórios oficiais locais. Também foram substituídos os guias candidatos de REC-03, REC-04, REC-11, REC-12 e REC-15. Os guias de REC-02, REC-07, REC-10 e REC-26 não tinham novos arquivos candidatos e foram preservados.
- Os 14 arquivos anteriores foram guardados como checkpoint reversível em `.codex-tmp-0243/revisao-31/aprovacao-2026-12-10/originais`; hashes e a decisão da proprietária constam em `registro-aprovacao.md`.
- O pacote privado local de preparação R2 foi atualizado em 14 das 173 entradas. Status: `owner-approved-local-not-uploaded-qpdf-recheck-pending`. Nenhum PDF foi enviado e o R2 permanece desativado. `pdfinfo` e hashes passaram; reotimização/`qpdf --check` pendentes.
- A plataforma continua sem acesso aos arquivos integrais. Nenhum PDF/guia completo foi incluído no bundle público ou sincronizado para a prévia. A infraestrutura de acesso protegido ainda não está configurada. Miniaturas públicas não foram trocadas porque as pranchas de revisão mostram conteúdo completo; preparar teasers reduzidos e autorizados é uma tarefa separada.
- Nome atualizado no catálogo do app: REC-10, “Meu termômetro de agora”. Sem mudança de interatividade, acesso, idade, oferta ou interpretação clínica.


## Apresentação visual dos recursos (10/12/2026)
- O detalhe é um template único e reutilizável para os 40 recursos; o exemplo Cartas de situações serviu como referência de composição, não como escopo isolado.
- O detalhe reúne uma prévia responsiva única (sem recortes repetidos que pareçam materiais diferentes), identificação oficial, opções de PDF/guia com indisponibilidade explícita, objetivo e contexto de uso descritos no catálogo.
- Os cards do catálogo usam moldura ilustrada e metadados compactos. A faixa exibida usa a faixa etária oficial do catálogo (4–12 anos) sem repetir todas as bandas de adaptação como se fossem prioridades.
- Novas prévias reduzidas JPEG (480×304) derivadas de recortes autorizados das versões aprovadas: REC-02, REC-03, REC-04, REC-07, REC-10, REC-11, REC-12, REC-15 e REC-26. Mantidas as miniaturas WebP existentes para os demais recursos. Manifesto atualizado; PDFs integrais não foram adicionados.
- Identidade visual existente mantida: DM Sans, Newsreader, fundos creme, cores das frentes e componentes arredondados. Layout reorganizado para desktop e empilhado com controles tocáveis em telas menores. Rodapé interno simplificado para uma faixa compacta em tom claro.
- `bun run build` passou no GitHub Actions para o commit 5757394. A primeira inspeção visual encontrou altura incorreta na galeria e prévias em branco nos cards; corrigido o dimensionamento explícito em ambos. A confirmação visual final após a nova sincronização continua pendente.


## Template compartilhado dos detalhes e miniaturas (10/12/2026)
- Confirmação da proprietária: a referência de Cartas de situações define a estrutura para detalhes de todos os recursos; não é uma alteração isolada de REC-01.
- O layout já é dirigido pelo catálogo e abre qualquer REC-xx pela query recurso, com galeria de prévias reduzidas, identificação oficial, informações do catálogo e opções com disponibilidade explícita.
- Prévia de catálogo agora usa um frame horizontal com camadas suaves, paleta da frente e imagem preenchendo o espaço. Para os nove itens revisados, usa teasers autorizados em JPEG recortados; restante mantém WebP reduzido.
- Corrigidos erros TypeScript de busca tipada, links, estado vazio do showcase, metadado de ilustração ausente e estado do recorte; a checagem de CI revelou e foi corrigido o segundo tipo opcional do detalhe. Workflow executa build antes do typecheck para gerar a árvore de rotas TanStack antes da checagem; depois executa lint e testes antes da entrega de preview.
- Validação desta revisão deve ser confirmada na execução GitHub Actions do commit, incluindo inspeção visual da lista e detalhes em telas representativas. Não declarar sincronização ou visualização concluída antes de verificar.


## Pré-visualizações compostas da biblioteca (10/12/2026)
- Integrei composições visuais 480×304 WebP para os 31 recursos sem prévia individual de revisão aprovada, a partir das miniaturas oficiais locais. O pacote reduzido soma aproximadamente 326 KB.
- As nove prévias JPEG específicas das revisões aprovadas (REC-02, REC-03, REC-04, REC-07, REC-10, REC-11, REC-12, REC-15, REC-26) permanecem prioritárias no mapa de assets; os outros 31 IDs usam as composições WebP.
- A composição destaca ilustrações, tabuleiros e partes reais do material dentro de cartões visuais com cores da frente, reduzindo a aparência de página inteira de PDF. Não foi acrescentado conteúdo terapêutico ou clínico.
- As fontes originais locais não foram alteradas. Só imagens reduzidas de pré-visualização entram no bundle público; PDFs, guias e atividades integrais permanecem privados.


## Linha visual unificada das 40 prévias (10/12/2026)
- Correção após inspeção da proprietária: todas as 40 miniaturas agora apontam para as composições WebP reduzidas e harmonizadas, inclusive os nove recursos que antes priorizavam JPG individuais.
- Os JPGs de revisão aprovados permanecem versionados como registro; não são mais servidos na grade nem na galeria do app.
- O template de detalhe permanece reutilizável para REC-01 a REC-40. A referência de Cartas de situações orienta a organização geral; textos e metadados seguem os dados oficiais por recurso.
- Confirmação visual da prévia após este commit ainda pendente; só solicitar F5 após verificar a versão efetivamente carregada.


## Ajuste da galeria de detalhes (10/12/2026)
- Inspeção em tela móvel mostrou quatro botões que eram apenas recortes de uma mesma imagem e davam aparência de galeria com itens inexistentes. O componente comum foi simplificado para uma só prévia responsiva, inteira e enquadrada.
- A alteração é compartilhada por REC-01 a REC-40; nenhuma página de recurso independente foi criada e nenhum texto clínico ou material foi alterado.


## Pré-visualizações substituídas pelos PDFs corrigidos (10/12/2026)
- Atualizei as miniaturas dos nove recursos com revisão aprovada: REC-02, REC-03, REC-04, REC-07, REC-10, REC-11, REC-12, REC-15 e REC-26.
- Cada miniatura WebP foi composta com recortes reais da primeira página do PDF aprovado correspondente, em quadros harmonizados pela cor oficial da frente. Nenhuma arte, instrução ou dado terapêutico foi criado ou reescrito.
- O caminho comum `/interface-art/resources/{id}.webp` continua alimentando os cards do catálogo e a imagem principal do detalhe; a substituição atualiza ambas as superfícies para esses nove IDs.
- Os outros 31 recursos mantêm as miniaturas aprovadas existentes. Os PDFs e guias completos permaneceram fora dos assets públicos; somente WebPs reduzidos foram adicionados.


## Cache das prévias visuais (10/12/2026)
- O endereço compartilhado das miniaturas inclui a versão `v=miniaturas-20261210-r2`, evitando que o navegador mantenha arquivos anteriores com o mesmo nome após a sincronização.


- Refinamento visual do REC-10: as quatro ilustrações e seus textos aprovados foram reorganizados em quadros maiores para leitura melhor nas miniaturas e no detalhe; o texto foi transcrito sem alteração a partir do PDF oficial.


## Modos de utilização (11/12/2026)
- Metadados de modos sincronizados com a fonte oficial local `CATALOGO_OFICIAL_CAIXA_TOD.json`; nenhum PDF ou guia comercial integral foi adicionado ao repositório público.
- Os 40 recursos têm versão imprimível; 27 são adequados como apoio visual estático em tela; 28 permitem alternativa entre papel e tela sem exigir combinação; 12 dependem de peças impressas para a mecânica integral.
- `printerlessPlatformAvailable` é separado de adequação. O filtro “Utilizar sem impressora” retorna somente recursos com experiência integral operacional confirmada: atualmente apenas REC34.
- O filtro de modo utiliza `uso`; o atalho sem impressora usa `semImpressora=true`. Os filtros combinam-se com frente, idade, tipo e situação. Momentos da sessão continuam sem associação oficial por recurso; selecionar um momento não zera indevidamente o catálogo nem presume recomendações.
- Ícones usam os modos explicitamente classificados; não inferem interatividade por texto livre. Só REC34 recebe ação para iniciar experiência. As demais nove experiências do escopo original continuam planejadas, não implementadas/testadas; preenchimento digital indisponível.
- Arquivos completos seguem sem acesso protegido conectado. Não publicar PDFs, criar senha de homologação no frontend, adicionar infraestrutura paga ou configurar Cloudflare nesta alteração.
- Classificação etária aprovada preservada. A oferta permanece em 40 recursos; não há Momentos Interativos REC41–45 cadastrados nesta revisão.

- Correção de catalogação durante o teste: REC-33 a REC-40 usam agora o nome canônico da quinta frente, “Engajamento e vínculo”, igual ao filtro oficial. Essa correção evita resultados vazios ao combinar frente com modalidade.


## Estado atual da disponibilidade (verificado em 18/12/2026)
- No início da auditoria, a versão 80 recebia 100% do tráfego. As mudanças de comunicação nesta revisão foram compiladas e implantadas pelo fluxo automático de `main`.
- A rota de acesso comercial exige compra/permissão e sessão; documentos usam `/api/documentos` protegido e armazenamento privado R2. A biblioteca mostra 40 recursos e 40 guias no catálogo, acessíveis a quem tem o Plano Completo.
- O Plano Básico não concede acesso à biblioteca; sua entrega permanece independente.
- O B06, Desafio Freio Rápido, tem rota e experiência interativa; B01–B05 aparecem no catálogo, mas seus cartões não apontam para documentos ou experiências próprias e não estão disponíveis nesta plataforma.
- Esta verificação confirmou código e implantação, não testou individualmente cada documento numa conta compradora nem substitui auditoria dos painéis Wiapy/Brevo/Cloudflare. As notas históricas deste arquivo descrevem estados anteriores; este bloco e as seções atualizadas acima registram o estado atual verificado.
