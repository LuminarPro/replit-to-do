import { useState } from "react";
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("A validação do e-mail da compra ainda não está conectada ao checkout. Este formulário não libera o acesso.");
  };

  return (
    <main className="customer-entry">
      <section className="customer-entry-art" aria-label="Psicóloga e criança exploram recursos terapêuticos">
        <img
          src="/interface-art/homologation-therapy-scene.png"
          alt="Psicóloga e criança exploram materiais terapêuticos juntos"
          fetchPriority="high"
          width="1024"
          height="1536"
        />
      </section>
      <section className="customer-entry-main">
        <Link className="customer-entry-brand" to="/entrar" aria-label="Caixa de Ferramentas Terapêuticas TOD">
          <img src="/interface-art/brand-toolbox.webp" alt="" width="76" height="68" />
          <span>Caixa de Ferramentas<br /><small>TERAPÊUTICAS TOD</small></span>
        </Link>
        <div className="customer-entry-panel">
          <p className="customer-entry-eyebrow">ACESSO À BIBLIOTECA</p>
          <h1>Vamos abrir a biblioteca.</h1>
          <p>Entre com o mesmo e-mail informado no checkout da Caixa de Ferramentas Terapêuticas TOD.</p>
          <form className="customer-entry-form" onSubmit={handleSubmit}>
            <label htmlFor="purchase-email">E-mail da compra</label>
            <input
              id="purchase-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              required
              aria-describedby={notice ? "entry-notice" : "entry-status"}
            />
            <button className="customer-entry-submit" type="submit">Entrar na biblioteca</button>
          </form>
          {notice ? (
            <p className="customer-entry-notice" id="entry-notice" role="alert">{notice}</p>
          ) : (
            <p className="customer-entry-quiet" id="entry-status">
              A conferência do e-mail da compra ainda está sendo preparada. Nenhum e-mail será enviado ou salvo nesta tela.
            </p>
          )}
        </div>
        <div className="customer-entry-decoration" aria-hidden="true">
          <span>☺</span><span>✣</span><span>♧</span>
        </div>
      </section>
    </main>
  );
}
