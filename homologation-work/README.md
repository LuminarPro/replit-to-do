# Homologação protegida da Caixa TOD

O Worker `caixatod` já utiliza esta camada para testes privados. A senha e o cookie de homologação são exclusivos da proprietária. A entrada comercial usa outra sessão e exige compra válida. Consulte o [guia de acesso](../ACESSO.md).

## Conteúdo

- `worker-entry.mjs`: autenticação temporária, biblioteca de teste, leitor e proxy de PDFs privados.
- `asset-index.json`: metadados sanitizados e chaves de objetos privados; não contém os PDFs nem credenciais.
- `worker-entry.test.mjs`: testes locais de sessão, bloqueio e leitura parcial.

## Validação local

```powershell
node --check .\homologation-work\worker-entry.mjs
node --test .\homologation-work\worker-entry.test.mjs
```

## Registro histórico de preparação em 11/12/2026

Os requisitos e o status abaixo pertencem à versão experimental anterior à integração com `src/server.ts`. Não siga o procedimento de substituição do Worker. O build atual usa Nitro e mantém o R2 privado.

1. Confirmar que o plano e os limites ativos da conta não geram cobrança adicional. Não alterar plano, spending limit ou produtos pagos.
2. Fazer cópia reversível do conteúdo e configurações atuais do Worker `caixatod`.
3. Preservar todos os módulos e o binding `ASSETS`; adicionar somente o binding `PRIVATE_FILES` ao bucket existente `caixa-tod-private`.
4. Configurar `HOMOLOGATION_PASSWORD` e `HOMOLOGATION_SIGNING_KEY` como secrets do Worker. Nunca gravá-los neste repositório.
5. Testar o acesso ao portal, PDF, guia, download, impressão e sessão antes de entregar o link.

Não publicar PDFs completos ou guias neste repositório. O código espera que o Worker leia os objetos do bucket privado já existente. O caminho `/homologacao` só responderá quando os dois secrets e o binding do R2 estiverem configurados.

O fallback para o app atual exige manter seus módulos intactos e carregar o módulo atual do app como `app.mjs`. Não substituir o Worker inteiro sem capturar e verificar primeiro seu conteúdo e configuração existentes.

## Status em 2026-12-11

- Código e índice de arquivos preparados; quatro testes automatizados passam localmente.
- Worker `caixatod` ainda sem binding para o bucket e sem secrets de homologação.
- A conexão Cloudflare não liberou leitura/publicação após duas tentativas de autenticação.
- O workflow de preview Lovable/ScaleHub foi acionado pelos commits; seu resultado precisa ser confirmado.
- Nenhuma alteração foi feita em `caixa-terapeutica-tod`.

