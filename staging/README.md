# Caixa TOD • pré-teste local isolado

O teste usa o Worker compilado no computador, com uma entrada exclusiva para staging. O Miniflare executa localmente o workerd e um banco D1 temporário. Não há endereço público, dados da produção, túnel ou serviço remoto. A configuração de publicação gerada pelo Nitro não é utilizada. Não publique este diretório. A data de compatibilidade local é 30/07/2026, correspondente ao runtime instalado.

## Reproduzir

1. Na raiz do projeto, com Node 24 e dependências do projeto instaladas, execute `bun run build`.
2. Entre em `staging` e execute `bun install --frozen-lockfile --ignore-scripts` para as dependências exclusivas de teste.
3. Execute `node --test isolation.test.mjs`. É necessária permissão para usar o loopback 127.0.0.1 nesta máquina.

O teste vincula somente o D1 local, aplica o esquema real em banco vazio e solicita o HTML de entrada. As tentativas de acessar biblioteca, PDF, homologação e APIs são negadas. Uma chamada externa, criação de sessão ou gravação de qualquer linha falha o teste. O ambiente é encerrado ao fim da execução. Este teste não valida a entrega de e-mail nem a confirmação do pagamento pela Wiapy.

## Limite para prosseguir

O formulário de webhook observado não mostrou campo para escolher o e-mail da compradora de teste. A [documentação da Wiapy](https://help.wiapy.com/pt-br/article/webhook-jtggmu/) não descreve um marcador confiável de simulação. Os pares do arquivo local foram confirmados anteriormente, mas um HTTP 200 e o estado `paid` não provam que o evento seja um teste. Nunca encaminhar o payload fictício ao código de concessão de direitos. Não salvar integração que possa encaminhar vendas reais.

**Alternativa para revisão** — testar a entrega separadamente, sem escrever em `purchases`. Um ambiente futuro pode autorizar exclusivamente o endereço da proprietária por convite temporário de teste, em armazenamento separado. O código só deve abrir uma biblioteca de demonstração sem arquivos privados, com expiração curta e remoção dos dados ao final. Não trocar o e-mail de uma notificação fictícia. Esse modo de convite ainda não foi habilitado.

## Antes de qualquer envio futuro

Verificar na Brevo se o remetente está verificado, o domínio autenticado e o envio transacional liberado no plano gratuito. Para um futuro Worker remoto isolado, usar credenciais exclusivas de staging. Nunca copiar chaves de produção ou de diagnósticos. Não usar parâmetros na URL, capturas de tela, histórico do terminal, repositório ou logs para transmitir credenciais.

Se uma credencial da Brevo for necessária após aprovação, a proprietária deve criá-la em Configurações → SMTP e API → Chaves API e MCP → Gerar uma nova chave API. Cadastrar diretamente em Cloudflare → Workers e Pages → caixatod-staging → Configurações → Variáveis e segredos → Adicionar → Secret, com o nome `BREVO_API_KEY`. Esse Worker remoto ainda não foi criado. Não usar o Worker de produção. Conferir [instruções da Brevo](https://help.brevo.com/hc/pt/articles/209467485-Crie-e-gerencie-suas-chaves-API) e [secrets da Cloudflare](https://developers.cloudflare.com/workers/configuration/secrets/).
