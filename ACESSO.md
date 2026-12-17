# Caixa TOD • revisão do acesso pós-compra

**Estado da entrega** — código local. Sem ativação comercial, envio de e-mails reais ou mudança de infraestrutura. O PDF continua apontando para [a entrada da biblioteca](https://caixatod.luminareduca.workers.dev/entrar). A página pública apenas solicita e valida o código.

## Regras de acesso

- Só os dois checkouts do Plano Completo entram na lista. Cada checkout precisa estar associado ao ID do produto correspondente em `products[].id`. Os dois podem usar o mesmo produto. Nunca inclua o checkout do Básico. O Básico continua com a entrega independente do e-book.
- O status `paid` libera a biblioteca atual. Compras adicionais não criam permissões extras. Este trabalho mantém o catálogo atual, inclusive o estado dos cartões dos bônus. Não há cobrança por jogos ou importação histórica.
- Cada par de provedor e transação gera no máximo uma linha de compra. O direito de acesso é derivado das compras da pessoa. Uma atualização `refunded` ou `chargedback` encerra o direito da transação, mesmo que chegue antes de `paid`. Outra compra válida preserva o acesso. Os demais estados não concedem acesso.
- O servidor verifica o direito no login, nas requisições de páginas protegidas e na entrega dos documentos. A rota `/api/documentos` aceita GET e HEAD, inclusive leitura parcial e download. A rota antiga `/homologacao/arquivo` continua exclusiva dos testes. Uma sessão comercial não abre a homologação. O botão de saída encerra as sessões desse navegador.
- Arquivos estáticos e conteúdo já carregado no navegador não são uma fronteira de segurança. Mantenha PDFs comerciais exclusivamente no bucket privado. Não é possível retirar cópias já baixadas.

## Ofertas conferidas na Wiapy

| Oferta | Preço observado | ID do produto no painel | Direito |
|---|---|---|---|
| [Plano Completo](https://pay.wiapy.com/4yVJ90yt4Nr) | R$ 27,90 | `6b1eea548e5ac86a66385a69` | Biblioteca completa vitalícia |
| [Promoção do pop-up](https://pay.wiapy.com/tNlJlEtvWQU) | R$ 22,90 | `6b209278d7ccec9ebafac977` | Biblioteca completa vitalícia |

Os dois IDs aparecem em “Selecione um ou mais produtos” no formulário de integração e nas páginas das ofertas. Isso não confirma a posição deles em uma notificação. Preço e link servem apenas para identificar a oferta visualmente.

O rascunho local `config/wiapy-completo.json` registra em `productId` os produtos do painel. Os dois `checkoutId` ficam nulos até confirmação. O Worker não lê o arquivo automaticamente e a política recusa essa configuração incompleta. Antes de usar `WIAPY_COMPLETE_CHECKOUTS`, confirmar separadamente `checkout.id` e `products[].id` em cada oferta. Se os campos tiverem outro significado, ajustar o mapeamento com base na evidência.

## Diagnóstico sem compra

Em Integrações → Webhook, o painel oferece seleção de produtos, pagamento aprovado, pagamento estornado, chargeback e Testar. Não há prévia visível no formulário observado. A documentação apresenta um exemplo de pagamento, sem garantir que o teste reproduza os dados do produto escolhido. Não enviar testes à rota comercial.

O utilitário `tools/wiapy-inspect.mjs` roda somente em loopback com Node 24. Não integra o Worker. Aceita POST local de JSON em `/completo` e `/promocao`, extrai só os IDs e não autentica pagamentos, persiste dados ou concede acesso. O nome da rota identifica a simulação, sem comprovar a origem. Não expor o utilitário à internet. A Wiapy não alcança o endereço local. O teste automatizado usa eventos simulados e encerra o servidor.

Para confirmar sem comprar, solicitar à Wiapy um exemplo específico de cada oferta, limitado aos dois campos de identificação, ou usar futuramente um receptor HTTPS isolado e autorizado, sem credenciais comerciais, com autenticação própria e sem logs de corpo ou cabeçalhos. Simular uma oferta por vez. Não aceitar dados genéricos como evidência. Se o teste misturar as duas ofertas ou sempre retornar IDs fictícios, manter a ativação bloqueada.

**Alternativa proposta, ainda desativada.** Se faltar `checkout.id`, confirmar com a Wiapy que os IDs do painel aparecem em `products[].id` e identificam exclusivamente a oferta principal do Completo. A lista pode incluir adicionais. Exigir filtro de integração restrito aos dois produtos, autenticação da notificação, pagamento aprovado, transação identificada, e-mail válido e correspondência inequívoca de um único produto autorizado. Recusar ausência de ID, carrinhos mistos ou ambíguos, dados de teste e produto Básico. Preservar deduplicação e revogação. Não aceitar somente preço, título, URL ou a ausência de checkout. Se a exclusividade não for demonstrável, manter a exigência dos pares.

Destino **futuro** — `https://caixatod.luminareduca.workers.dev/api/webhooks/wiapy`. A Wiapy envia POST JSON com o token diretamente em `Authorization`. Nenhum token vai na URL. [Referência oficial da Wiapy](https://help.wiapy.com/pt-br/article/webhook-jtggmu/).

## Configuração futura, somente após aprovação

Primeiro testar em ambiente isolado, com banco, credenciais e arquivos de teste próprios. Não reutilizar credenciais de produção em previews. Uma alteração na main aciona a publicação automática. Salvar variáveis no painel também pode criar uma nova versão.

### 1. Infraestrutura

1. Confirmar o plano gratuito e o consumo compartilhado da conta antes de provisionar. Não habilitar planos, excedentes ou limites financeiros. O R2 tem cobranças possíveis além da franquia.
2. Após autorização, preparar o banco D1 dedicado `caixatod-access` e aplicar uma vez o esquema [d1/0001_access.sql](./d1/0001_access.sql). Verificar as quatro tabelas. Não executar esse arquivo em um banco compartilhado.
3. Informar o UUID real unicamente na variável de **build** `CAIXATOD_D1_ID`. O Vite/Nitro inclui o binding `DB` e conserva as variáveis do Worker com `keep_vars` quando o UUID está presente. Sem UUID, o build permanece sem D1. Após a ativação, garantir o UUID em todos os builds seguintes. Não editar arquivos gerados.
4. Conferir a configuração gerada em `.output/server/wrangler.json` antes de publicar. Preservar `caixatod`, `ASSETS`, `PRIVATE_FILES`, `caixa-tod-private`, os secrets de homologação e a conexão GitHub atual.

### 2. Brevo e domínio adquirido na GoDaddy

1. Usar Brevo Free, confirmar a habilitação dos e-mails transacionais e escolher um remetente do domínio ou subdomínio. Em Configurações → Remetentes, domínios e IPs → Domínios, adicionar o domínio de envio e escolher autenticação manual.
2. Verificar onde os servidores DNS estão hospedados. Se for na GoDaddy, abrir Portfólio de domínios → domínio → DNS → Adicionar novo registro. Usar os nomes e valores exatos gerados pela Brevo para aquele domínio, sem duplicar o sufixo.
3. Adicionar **TXT de verificação Brevo**, **dois CNAME de DKIM ou um TXT de DKIM**, conforme a tela, e verificar o **TXT DMARC** em `_dmarc` do domínio de envio. Se já existir DMARC, revisar a política e manter um único registro. Não sobrescrever registros existentes nem trocar MX, servidores DNS ou criar um segundo SPF.
4. Autenticar o domínio na Brevo, verificar o remetente e testar a entrega antes da abertura comercial. Gerar a chave de API transacional e guardá-la somente em um secret do Worker. Não usar chave SMTP aqui.
5. Conferir [instruções da Brevo para GoDaddy](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC) e [API transacional](https://developers.brevo.com/docs/send-a-transactional-email).

### 3. Variáveis do Worker

Em Workers e Pages → caixatod → ambiente autorizado → Configurações → Variáveis e segredos → Adicionar, escolher **Secret** para cada credencial abaixo. Não usar prefixo VITE_, repositório, chat ou logs. Para produção, aguardar autorização específica. [Documentação Cloudflare](https://developers.cloudflare.com/workers/configuration/secrets/).

| Secret | Origem |
|---|---|
| `WIAPY_WEBHOOK_TOKEN` | Token aleatório dedicado, idêntico ao cadastrado na Wiapy para esse webhook |
| `BREVO_API_KEY` | Chave da API da Brevo |
| `OTP_SECRET` | Chave aleatória independente, com pelo menos 32 bytes de entropia |
| `SESSION_SECRET` | Outra chave aleatória independente, com pelo menos 32 bytes de entropia |

Manter `HOMOLOGATION_PASSWORD` e `HOMOLOGATION_SIGNING_KEY` exclusivos da proprietária.

| Variável de execução, tipo texto | Conteúdo |
|---|---|
| `WIAPY_COMPLETE_CHECKOUTS` | Vetor JSON com exatamente dois objetos. Cada objeto tem as propriedades de texto `checkoutId` e `productId`. Os checkouts devem ser distintos. |
| `ACCESS_VALIDITY` | Plano Completo vitalício confirmado para os dois checkouts. O padrão é `unlimited`, sem vencimento. Manter ausente ou definir explicitamente `unlimited`. A sessão de 30 dias pode ser renovada sem nova compra. Estorno e chargeback continuam revogando o direito daquela compra. |
| `EMAIL_PROVIDER` | `brevo` após validar a conta |
| `EMAIL_FROM` | Endereço do remetente já verificado |
| `COMMERCIAL_ACCESS` | Manter ausente ou desativada. Somente o valor exato `enabled` habilita o fluxo. Reservar para a última etapa autorizada. |

O endpoint comercial desativado responde 503. Sem os dois pares, pagamentos aprovados não são liberados. Antes de aceitar vendas, confirmar a configuração e uma compra simulada de ponta a ponta. Quando desativado, também será necessário reconciliar eventos perdidos, inclusive estornos. Não presumir que a Wiapy fará reenvio automático.

## Operação e consumo

- Código de seis dígitos, único, válido por dez minutos. Há cinco tentativas, intervalo de 60 segundos entre emissões e limitação por endereço e IP. A resposta é genérica para evitar revelar compradores. A sessão dura até 30 dias, subordinada ao direito ativo. O D1 guarda somente verificadores HMAC de códigos e tokens. A limpeza é oportunista.
- O aplicativo reserva até 285 envios por dia UTC. Os avisos nos logs ocorrem em 210, 255 e 285 reservas. Falhas de envio também consomem a reserva. O limite local não inclui outros sistemas que usem a mesma conta. Acompanhar o painel da Brevo e manter folga. Não há alerta externo automático.
- Monitorar as métricas de leituras, gravações e armazenamento do D1, requisições do Worker e operações A/B do R2 no painel. Consultar [D1](https://developers.cloudflare.com/d1/platform/pricing/), [R2](https://developers.cloudflare.com/r2/pricing/) e [Brevo Free](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan). Os contadores locais não garantem teto financeiro na conta.
- Se houver falha de banco, a operação protegida falha sem conceder acesso. Investigar respostas 401, 422 e 503 do webhook e reconciliar as transações no painel. Não armazenar notificações integrais ou imprimir segredos.

## Validação local

Usar Node 24 e dependências do lockfile. `bun run test:access` executa a suíte de acesso e a de homologação. Para incluir o Worker compilado, executar o build local, definir `TEST_BUILT_WORKER=1` apenas no processo de teste e repetir a suíte. Os testes usam SQLite em memória, um bucket fictício, IDs aleatórios e a API Brevo simulada. Não fazem chamadas reais. Antes de publicar, validar também D1, provedor, domínio, formulários em celular e comportamento de expiração em um ambiente isolado.
