import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/entrar")({
  head: () => ({
    meta: [
      { title: "Entrar | Caixa de Ferramentas Terapêuticas TOD" },
      { name: "description", content: "Acesse a Caixa de Ferramentas Terapêuticas TOD." },
    ],
  }),
  component: EntryPage,
});

function EntryPage() {
  const [notice, setNotice] = useState("");
  const [codeExpired, setCodeExpired] = useState(false);

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait(wait - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function submit(validate: boolean) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    setCodeExpired(false);
    try {
      const res = await fetch(validate ? "/api/acesso/validar" : "/api/acesso/codigo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        cache: "no-store",
        redirect: "error",
        body: JSON.stringify(validate ? { email, code } : { email }),
      });
      if (validate && res.status === 204) {
        window.location.replace("/");
        return;
      }
      if (!validate && res.status === 202) {
        setChecking(true);
        setCode("");
        setWait(60);
      } else if (validate && res.status === 410) {
        setCodeExpired(true);
      } else if (res.status === 429) {
        setNotice("Muitas tentativas. Aguarde alguns minutos e tente novamente.");
      } else if (res.status === 401) {
        setNotice("Código inválido ou já utilizado. Confira os seis dígitos e tente novamente.");
      } else {
        setNotice("O acesso está temporariamente indisponível. Tente novamente mais tarde.");
      }
    } catch {
      setNotice("Não foi possível conectar. Confira sua internet e tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit(checking);
  };

  return (
    <main className="customer-entry">
      <section
        className="customer-entry-art"
        aria-label="Psicóloga e criança exploram recursos terapêuticos"
      >
        <img
          src="/interface-art/homologation-therapy-scene.png"
          alt="Psicóloga e criança exploram materiais terapêuticos juntos"
          fetchPriority="high"
          width="1024"
          height="1536"
        />
      </section>
      <section className="customer-entry-main">
        <Link
          className="customer-entry-brand"
          to="/entrar"
          aria-label="Caixa de Ferramentas Terapêuticas TOD"
        >
          <img src="/interface-art/brand-toolbox.webp" alt="" width="76" height="68" />
          <span>
            Caixa de Ferramentas
            <br />
            <small>TERAPÊUTICAS TOD</small>
          </span>
        </Link>
        <div className="customer-entry-panel">
          <p className="customer-entry-eyebrow">ACESSO À BIBLIOTECA</p>
          <h1>{checking ? "Confira seu e-mail" : "Vamos abrir a biblioteca."}</h1>
          <p aria-live="polite">
            {checking ? (
              <>
                Se houver uma compra ativa do Plano Completo para{" "}
                <strong className="break-all">{email}</strong>, você receberá um código válido por
                24 horas. Confira também o spam.
              </>
            ) : (
              "Entre com o mesmo e-mail usado na compra do Plano Completo."
            )}
          </p>
          {checking && (
            <p className="text-sm" role="status">
              Aguarde até 2 minutos e confira a caixa de Spam/Promoções antes de pedir um novo código.
            </p>
          )}
          <form className="customer-entry-form" onSubmit={handleSubmit} aria-busy={busy}>
            {checking ? (
              <>
                <label htmlFor="login-code">Código de 6 dígitos</label>
                <input
                  id="login-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  disabled={busy}
                />
              </>
            ) : (
              <>
                <label htmlFor="purchase-email">E-mail da compra</label>
                <input
                  id="purchase-email"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@email.com"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={busy}
                />
              </>
            )}
            <button className="customer-entry-submit" type="submit" disabled={busy}>
              {busy ? "Aguarde…" : checking ? "Entrar na biblioteca" : "Receber código por e-mail"}
            </button>
            {checking && (
              <div className="flex flex-wrap justify-between gap-3 text-sm">
                <button
                  type="button"
                  className="underline disabled:opacity-60"
                  disabled={busy || wait > 0}
                  onClick={() => void submit(false)}
                >
                  {wait ? `Reenviar em ${wait}s` : "Reenviar código"}
                </button>
                <button
                  type="button"
                  className="underline"
                  disabled={busy}
                  onClick={() => {
                    setChecking(false);
                    setCode("");
                    setNotice("");
                  }}
                >
                  Trocar e-mail
                </button>
              </div>
            )}
          </form>
          {codeExpired && (
            <div className="customer-entry-notice" role="alert">
              <p>Esse código expirou.</p>
              <a className="underline" href="/entrar">
                Pedir novo código
              </a>
            </div>
          )}
          {notice && (
            <p className="customer-entry-notice" role="alert">
              {notice}
            </p>
          )}
        </div>
        <div className="customer-entry-decoration" aria-hidden="true">
          <span>☺</span>
          <span>✣</span>
          <span>♧</span>
        </div>
      </section>
    </main>
  );
}
