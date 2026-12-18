# Caixa TOD • revisão do acesso pós-compra

**Estado atual (18/12/2026)** — a proprietária confirmou compra aprovada do Plano Completo promocional, recebimento do código por e-mail e login bem-sucedido na biblioteca. O Worker `caixatod` está em produção; a implantação automática acompanha commits em `main`. O código valida a compra e a sessão no D1 e entrega documentos por rota protegida via R2 privado. O PDF de obrigado continua apontando para [a entrada da biblioteca](https://caixatod.luminareduca.workers.dev/entrar). O Plano Básico mantém sua entrega independente e não libera a biblioteca. Secrets e configurações externas permanecem nos painéis Wiapy, Brevo e Cloudflare; nunca registrar seus valores aqui.

As seções seguintes contêm decisões e passos de configuração da implantação inicial. Quando forem descritos como pendentes, são registros históricos; não repetir sem conferir o estado atual dos painéis.

## Regras de acesso

- Só os dois checkouts do Plano Completo entram na lista. Cada checkout precisa estar associado ao ID do produto correspondente em `products[].id`. Os dois podem usar o mesmo produto. Nunca inclua o checkout do Básico. O Básico continua com a entrega independente do e-book.
- O status `paid` libera a biblioteca atual. Compras adicionais não criam permissões extras. Este trabalho mantém o catálogo atual, inclusive o estado dos cartões dos bônus. Não há cobrança por jogos ou importação histórica.
- Cada par de provedor e transação gera no máximo uma linha de compra. O direito de acesso é derivado das compras da pessoa. Uma atualização `refunded` ou `chargedback` encerra o direito da transação, mesmo que chegue antes de `paid`. Outra compra válida preserva o acesso. Os demais estados não concedem acesso.
- O servidor verifica o direito no login, nas requisições de páginas protegidas e na entrega dos documentos. A rota `/api/documentos` aceita GET e HEAD, inclusive leitura parcial e download. A rota antiga `/homologacao/arquivo` continua exclusiva dos testes. Uma sessão comercial não abre a homologação. O botão de saída encerra as sessões desse navegador.
- Arquivos estáticos e conteúdo já carregado no navegador não são uma fronteira de segurança. Mantenha PDFs comerciais exclusivamente no bucket privado. Não é possível retirar cópias já baixadas.

## Ofertas conferidas na Wiapy

| Oferta | Preço observado | `checkout.id` | `products[].id` |
|---|---|---|---|
| [Plano Completo](https://pay.wiapy.com/4yVJ90yt4Nr) | R$ 27,90 | `6b1eea548e5ac86a66385a69` | `6b244f8214bbf1ee843e8db3` |
| [Promoção do pop-up](https://pay.wiapy.com/tNlJlEtvWQU) | R$ 22,90 | `6b209278d7ccec9ebafac977` | `6b244fb3422cc8b6123e7266` |

Os dois IDs aparecem em “Selecione um ou mais produtos” no formulário de integração e nas páginas das ofertas. Isso não confirma a posição deles em uma notificação. Preço e link servem apenas para identificar a oferta visualmente.

O mapeamento foi confirmado pelo teste de webhook da própria Wiapy (17/12/2026). O checkout padrão `6b1eea548e5ac86a66385a69` enviou o produto `6b244f8214bbf1ee843e8db3`; o checkout promocional `6b209278d7ccec9ebafac977` enviou o produto `6b244fb3422cc8b6123e7266`. `checkout.id` e `products[].id` são campos distintos. O arquivo `config/wiapy-completo.json` registra esses pares. O teste usou payload fictício e não concedeu acesso nem criou uma integração persistente na Wiapy.

## Diagnóstico histórico sem compra (staging)

Em Integrações → Webhook, o painel oferece seleção de produtos, pagamento aprovado, pagamento estornado, chargeback e Testar. Em um Worker HTTPS separado, sem banco, R2 ou integração comercial, os dois testes de pagamento aprovado retornaram HTTP 200. O teste do checkout padrão e o promocional enviaram os pares acima. A Wiapy informou que o teste usa dados fictícios; isso confirma o formato/mapeamento apresentado no teste, não prova uma transação financeira real.

O utilitário `tools/wiapy-inspect.mjs` roda somente em loopback com Node 24. Não integra o Worker. Aceita POST local de JSON em `/completo` e `/promocao`, extrai só os IDs e não autentica pagamentos, persiste dados ou concede acesso. O nome da rota identifica a simulação, sem comprovar a origem. Não expor o utilitário à internet. O teste automatizado usa eventos simulados e encerra o servidor.

Para confirmar sem comprar, solicitar à Wiapy um exemplo específico de cada oferta, limitado aos dois campos de identificação, ou usar futuramente um receptor HTTPS isolado e autorizado, sem credenciais comerciais, com autenticação própria e sem logs de corpo ou cabeçalhos. Simular uma oferta por vez. Não aceitar dados genéricos como evidência. Se o teste misturar as duas ofertas ou sempre retornar IDs fictícios, manter a ativação bloqueada.

**Alternativa proposta, ainda desativada.** Se faltar `checkout.id`, confirmar com a Wiapy que os IDs do painel aparecem em `products[].id` e identificam exclusivamente a oferta principal do Completo. A lista pode incluir adicionais. Exigir filtro de integração restrito aos dois produtos, autenticação da notificação, pagamento aprovado, transação identificada, e-mail válido e correspondência inequívoca de um único produto autorizado. Recusar ausência de ID, carrinhos mistos ou ambíguos, dados de teste e produto Básico. Preservar deduplicação e revogação. Não aceitar somente preço, título, URL ou a ausência de checkout. Se a exclusividade não for demonstrável, manter a exigência dos pares.

Destino **futuro** — `https://caixatod.luminareduca.workers.dev/api/webhooks/wiapy`. A Wiapy envia POST JSON com o token diretamente em `Authorization`. Nenhum token vai na URL. [Referência oficial da Wiapy](https://help.wiapy.com/pt-br/article/webhook-jtggmu/).

## Registro histórico da configuração inicial

Este checklist registra a preparação anterior ao primeiro deploy comercial. Os itens abaixo não representam pendências atuais. Para mudanças futuras, confira primeiro o Worker e os serviços externos; commits em `main` acionam a implantação automática. Salvar variáveis no painel também pode criar uma nova versão.

### 1. Infraestrutura

1. O banco D1 dedicado `caixatod-access` já foi criado e recebeu uma vez o esquema [d1/0001_access.sql](./d1/0001_access.sql). UUID: `1de9403a-07f0-4804-8c00-9daf1afee27a`. As tabelas estão vazias; o banco de staging permanece separado.
2. A variável de build `CAIXATOD_D1_ID` já está cadastrada no gatilho de produção do Worker `caixatod`. O Vite/Nitro gera o binding `DB` e mantém as variáveis do Worker com `keep_vars`; isso foi confirmado no build local com o UUID real. A versão publicada continua sem o binding até o próximo deploy.
3. A configuração gerada preserva `caixatod`, `ASSETS`, `PRIVATE_FILES`, `caixa-tod-private` e os secrets de homologação. Não editar arquivos gerados.

### 2. Brevo e domínio adquirido na GoDaddy

1. Usar Brevo Free, confirmar a habilitação dos e-mails transacionais e escolher um remetente do domínio ou subdomínio. Em Configurações → Remetentes, domínios e IPs → Domínios, adicionar o domínio de envio e escolher autenticação manual.
2. Verificar onde os servidores DNS estão hospedados. Se for na GoDaddy, abrir Portfólio de domínios → domínio → DNS → Adicionar novo registro. Usar os nomes e valores exatos gerados pela Brevo para aquele domínio, sem duplicar o sufixo.
3. Adicionar **TXT de verificação Brevo**, **dois CNAME de DKIM ou um TXT de DKIM**, conforme a tela, e verificar o **TXT DMARC** em `_dmarc` do domínio de envio. Se já existir DMARC, revisar a política e manter um único registro. Não sobrescrever registros existentes nem trocar MX, servidores DNS ou criar um segundo SPF.
4. Autenticar o domínio na Brevo, verificar o remetente e testar a entrega antes da abertura comercial. Gerar a chave de API transacional e guardá-la somente em um secret do Worker. Não usar chave SMTP aqui.
5. Conferir [instruções da Brevo para GoDaddy](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC) e [API transacional](https://developers.brevo.com/docs/send-a-transactional-email).

### 3. Variáveis do Worker

Em Workers e Pages → caixatod → Produção → Configurações → Variáveis e segredos → Adicionar, escolher **Secret** para as credenciais abaixo. Não usar prefixo VITE_, repositório, chat ou logs. `OTP_SECRET`, `SESSION_SECRET`, `WIAPY_WEBHOOK_TOKEN` e `BREVO_API_KEY` estão cadastrados como secrets no Worker; os valores não devem ser copiados para o repositório, chat ou logs. [Documentação Cloudflare](https://developers.cloudflare.com/workers/configuration/secrets/).

| Secret | Origem |
|---|---|
| `WIAPY_WEBHOOK_TOKEN` | Token aleatório dedicado, idêntico ao cadastrado na Wiapy para esse webhook |
| `BREVO_API_KEY` | Chave da API da Brevo |
| `OTP_SECRET` | Já configurado no Worker de produção |
| `SESSION_SECRET` | Já configurado no Worker de produção |

Manter `HOMOLOGATION_PASSWORD` e `HOMOLOGATION_SIGNING_KEY` exclusivos da proprietária.

| Variável de execução, tipo texto | Conteúdo |
|---|---|
| `WIAPY_COMPLETE_CHECKOUTS` | Vetor JSON com exatamente dois objetos. Cada objeto tem as propriedades de texto `checkoutId` e `productId`. Os checkouts devem ser distintos. |
| `ACCESS_VALIDITY` | Plano Completo vitalício confirmado para os dois checkouts. O padrão é `unlimited`, sem vencimento. Manter ausente ou definir explicitamente `unlimited`. A sessão dura até 400 dias, mas continua subordinada ao direito ativo. Estorno e chargeback continuam revogando o direito daquela compra. |
| `EMAIL_PROVIDER` | `brevo` após validar a conta |
| `EMAIL_FROM` | Endereço do remetente já verificado |
| `COMMERCIAL_ACCESS` | A versão preparada para publicação define `enabled`; o Worker publicado permanece inalterado até o deploy. |

O build define `COMMERCIAL_ACCESS=enabled`, `ACCESS_VALIDITY=unlimited`, `EMAIL_PROVIDER=brevo`, `EMAIL_FROM=acesso@luminarpro.online` e os dois pares de checkout/produto confirmados. A rota só será ativada no Worker quando a versão nova for publicada; ela depende do binding D1 e dos secrets já cadastrados.

Sem o binding D1, os secrets ou os dois pares de checkout/produto, o sistema falha sem conceder acesso. Antes de iniciar tráfego, validar o recebimento de um pagamento, o envio e uso do código, o acesso à biblioteca e a revogação após reembolso/chargeback. Eventos ocorridos enquanto o webhook estiver indisponível deverão ser reconciliados no painel da Wiapy; não presumir reenvio automático.

## Operação e consumo

- Código de seis dígitos, único, válido por 24 horas. Há cinco tentativas, intervalo de 60 segundos entre emissões e limitação por endereço e IP. A tela distingue código expirado de código incorreto. A sessão dura até 400 dias, subordinada à validação do direito ativo no D1 a cada requisição. O D1 guarda somente verificadores HMAC de códigos e tokens. A limpeza é oportunista.
- O aplicativo reserva até 285 envios por dia UTC. Os avisos nos logs ocorrem em 210, 255 e 285 reservas. Falhas de envio também consomem a reserva. O limite local não inclui outros sistemas que usem a mesma conta. Acompanhar o painel da Brevo e manter folga. Não há alerta externo automático.
- Monitorar as métricas de leituras, gravações e armazenamento do D1, requisições do Worker e operações A/B do R2 no painel. Consultar [D1](https://developers.cloudflare.com/d1/platform/pricing/), [R2](https://developers.cloudflare.com/r2/pricing/) e [Brevo Free](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan). Os contadores locais não garantem teto financeiro na conta.
- Se houver falha de banco, a operação protegida falha sem conceder acesso. Investigar respostas 401, 422 e 503 do webhook e reconciliar as transações no painel. Não armazenar notificações integrais ou imprimir segredos.

## Validação local

Usar Node 24 e dependências do lockfile. `bun run test:access` executa a suíte de acesso e a de homologação. Para incluir o Worker compilado, executar o build local, definir `TEST_BUILT_WORKER=1` apenas no processo de teste e repetir a suíte. Os testes usam SQLite em memória, um bucket fictício, IDs aleatórios e a API Brevo simulada. Não fazem chamadas reais. Esses passos foram o procedimento de validação anterior à publicação comercial. Para alterações futuras, valide com o ambiente apropriado e confira as configurações externas sem expor credenciais.
