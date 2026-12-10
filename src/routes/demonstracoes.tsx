import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, EyeOff, ShieldCheck } from "lucide-react";

import { PageIntro } from "@/components/page-intro";
import { StatusBadge } from "@/components/status-badge";

export const Route = createFileRoute("/demonstracoes")({
  head: () => ({
    meta: [
      { title: "Demonstrações aguardando aprovação | TOD" },
      { name: "description", content: "Área reservada para futuras demonstrações TOD, atualmente sem vídeos, interações ou materiais liberados." },
      { property: "og:title", content: "Demonstrações aguardando aprovação | TOD" },
      { property: "og:description", content: "Nenhuma demonstração está disponível nesta versão da Caixa de Ferramentas Terapêuticas TOD." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemonstrationsPage,
});

function DemonstrationsPage() {
  return (
    <main id="topo">
      <PageIntro
        eyebrow="Demonstrações"
        title="Nada para reproduzir neste momento."
        description="Esta área está reservada, mas não apresenta vídeos, prévias interativas ou simulações de uso enquanto os materiais aguardam aprovação."
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </PageIntro>
      <section className="section-space">
        <div className="mx-auto w-full max-w-[900px] px-5 sm:px-8 lg:px-12">
          <div className="relative overflow-hidden rounded-[32px] border border-foreground/10 bg-primary p-8 text-primary-foreground sm:p-12">
            <svg viewBox="0 0 420 160" className="absolute -right-12 -top-4 w-[330px] text-primary-foreground/10" fill="none" aria-hidden="true">
              <rect x="36" y="20" width="140" height="100" rx="22" stroke="currentColor" strokeWidth="3" transform="rotate(-12 36 20)" />
              <rect x="132" y="40" width="160" height="110" rx="24" stroke="currentColor" strokeWidth="3" transform="rotate(8 132 40)" />
              <circle cx="324" cy="36" r="24" fill="var(--coral)" opacity=".7" />
            </svg>
            <div className="relative max-w-lg">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-foreground/10 text-coral">
                <EyeOff className="size-6" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h2 className="mt-10 font-display text-3xl leading-tight tracking-[-0.035em] sm:text-4xl">Demonstrações aguardando aprovação.</h2>
              <p className="mt-4 text-sm leading-7 text-primary-foreground/65">Não há player, vídeo, formulário ou interação candidata nesta fundação. O espaço será definido somente após a revisão editorial.</p>
              <StatusBadge inverse className="mt-7">Em preparação</StatusBadge>
            </div>
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-foreground/10 bg-paper p-5 text-sm leading-6 text-muted-foreground">
            <ShieldCheck className="mt-1 size-5 shrink-0 text-coral-dark" aria-hidden="true" />
            <p>Esta versão não coleta dados, não oferece atendimento e não apresenta recomendações clínicas.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
