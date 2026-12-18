import { emailAddress, type Bindings } from "./config.ts";

export type Mailer = (recipient: string, code: string) => Promise<void>;

function safeDiagnostic(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const text = String(value)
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
  const from = emailAddress(env.EMAIL_FROM);
  const key = env.BREVO_API_KEY;
  if (env.EMAIL_PROVIDER !== "brevo" || !from || !key?.trim()) return null;
  return async (recipient, code) => {
    let response: Response;
    try {
      response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          sender: { email: from, name: "Caixa de Ferramentas TOD" },
          to: [{ email: recipient }],
          subject: "Seu código de acesso à Caixa TOD",
          textContent: `Seu código de acesso é ${code}. Ele vale por 24 horas e só pode ser usado uma vez. Não compartilhe esse código. Se você não o solicitou, ignore esta mensagem.`,
        }),
      });
    } catch (error) {
      console.error("Caixa TOD: falha de conexão com Brevo", {
        errorType: error instanceof Error ? error.name : "UnknownError",
      });
      throw new Error("Falha no envio");
    }

    if (!response.ok) {
      console.error("Caixa TOD: Brevo recusou o envio", await brevoErrorDetails(response));
      throw new Error("Falha no envio");
    }
  };
}
