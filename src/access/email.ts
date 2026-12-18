import { emailAddress, type Bindings } from "./config.ts";

export type Mailer = (recipient: string, code: string) => Promise<void>;

function safeDiagnostic(value: unknown, secrets: string[] = []): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  let text = String(value);
  for (const secret of secrets) {
    if (secret) text = text.split(secret).join("[redigido]");
  }
  text = text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redigido]")
    .replace(/\b\d{6}\b/g, "[redigido]")
    .replace(/\b(?:xkeysib-)?[A-Za-z0-9_-]{32,}\b/gi, "[redigido]")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.slice(0, 240) : undefined;
}

async function brevoErrorDetails(response: Response) {
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { status: response.status };
  }
  const error = payload as Record<string, unknown>;
  return {
    status: response.status,
    code: safeDiagnostic(error["code"]),
    message: safeDiagnostic(error["message"]),
  };
}

export function configuredMailer(env: Bindings): Mailer | null {
  const from = emailAddress(env.EMAIL_FROM?.trim());
  const key = env.BREVO_API_KEY?.trim();
  const endpoint = "https://api.brevo.com/v3/smtp/email".trim();
  if (env.EMAIL_PROVIDER?.trim() !== "brevo" || !from || !key) return null;

  return async (recipient, code) => {
    let response: Response;
    try {
      const headers = new Headers({
        "api-key": key,
        "content-type": "application/json",
        accept: "application/json",
      });
      const request = new Request(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify({
          sender: { email: from.trim(), name: "Caixa de Ferramentas TOD" },
          to: [{ email: recipient.trim() }],
          subject: "Seu código de acesso à Caixa TOD",
          textContent: `Seu código de acesso é ${code}. Ele vale por 24 horas e só pode ser usado uma vez. Não compartilhe esse código. Se você não o solicitou, ignore esta mensagem.`,
        }),
      });
      response = await fetch(request);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Caixa TOD: falha de conexão com Brevo", {
        errorType: error instanceof Error ? error.name : "UnknownError",
        message: safeDiagnostic(errorMessage, [key, from, recipient, code]),
      });
      throw new Error("Falha no envio");
    }

    if (!response.ok) {
      console.error("Caixa TOD: Brevo recusou o envio", await brevoErrorDetails(response));
      throw new Error("Falha no envio");
    }
  };
}
