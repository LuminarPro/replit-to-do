import { emailAddress, type Bindings } from "./config.ts";

export type Mailer = (recipient: string, code: string) => Promise<void>;

export function configuredMailer(env: Bindings): Mailer | null {
  const from = emailAddress(env.EMAIL_FROM);
  const key = env.BREVO_API_KEY;
  if (env.EMAIL_PROVIDER !== "brevo" || !from || !key?.trim()) return null;
  return async (recipient, code) => {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { email: from, name: "Caixa de Ferramentas TOD" },
        to: [{ email: recipient }],
        subject: "Seu código de acesso à Caixa TOD",
        textContent: `Seu código de acesso é ${code}. Ele vale por 10 minutos e só pode ser usado uma vez. Não compartilhe esse código. Se você não o solicitou, ignore esta mensagem.`,
      }),
    });
    if (!response.ok) throw new Error("Falha no envio");
  };
}
