import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, FileCheck2 } from "lucide-react";

import { PageIntro } from "@/components/page-intro";
import { StatusBadge } from "@/components/status-badge";
import { fronts } from "@/data/toolbox";

export const Route = createFileRoute("/guias-profissionais")({
  head: () => ({
    meta: [
      { title: "Guias profissionais em revisão | TOD" },
      { name: "description", content: "Estrutura das cinco frentes dos 40 guias profissionais TOD, com conteúdos em produção e revisão." },
      { property: "og:title", content: "Guias profissionais em revisão | TOD" },
      { property: "og:description", content: "Conheça a estrutura editorial dos guias profissionais TOD. Nenhum conteúdo está liberado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GuidesPage,
});

function GuidesPage() {
  return (
    <main id="topo">
      <PageIntro
        eyebrow="40 guias profissionais"
        title="Uma camada editorial em revisão."
        description="A estrutura dos guias acompanha as cinco frentes oficiais. Títulos, textos e materiais completos não são apresentados nesta versão."
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </PageIntro>
      <section className="section-space">
        <div className="mx-auto w-full max-w-[1100px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
            <div className="flex flex-col justify-between rounded-[28px] bg-primary p-7 text-primary-foreground sm:p-9">
              <BookOpen className="size-8 text-coral" strokeWidth={1.5} aria-hidden="true" />
              <div className="mt-16">
                <strong className="font-display text-7xl font-semibold tracking-[-0.07em]">40</strong>
                <p className="mt-2 text-lg font-bold">guias profissionais</p>
                <p className="mt-3 text-sm leading-6 text-primary-foreground/65">Quantidade oficial. Conteúdo em produção e revisão.</p>
              </div>
            </div>
            <div className="rounded-[28px] border border-foreground/10 bg-paper p-4 sm:p-6">
              <div className="flex items-center gap-3 px-3 py-3">
                <FileCheck2 className="size-5 text-coral-dark" aria-hidden="true" />
                <h2 className="text-sm font-bold text-foreground">Estrutura por frente</h2>
              </div>
              <div className="mt-2 flex flex-col gap-2">
                {fronts.map((front) => (
                  <article key={front.id} className="flex flex-col gap-4 rounded-2xl border border-foreground/10 p-4 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between" style={{ backgroundColor: front.color }}>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-extrabold tracking-[0.12em] text-foreground/45">{front.number}</span>
                      <h3 className="text-sm font-bold leading-5 text-foreground">{front.name}</h3>
                    </div>
                    <StatusBadge className="shrink-0 border-foreground/10 bg-paper/45 px-2.5 py-1 text-[9px]">Em revisão</StatusBadge>
                  </article>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">Nenhum guia, leitor de PDF ou material profissional completo está disponível nesta fundação.</p>
        </div>
      </section>
    </main>
  );
}
