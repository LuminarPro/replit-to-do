import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { BonusCard } from "@/components/bonus-card";
import { PageIntro } from "@/components/page-intro";
import { bonuses } from "@/data/toolbox";

export const Route = createFileRoute("/bonus")({
  head: () => ({
    meta: [
      { title: "Bônus interativos e coleções | TOD" },
      { name: "description", content: "Explore as coleções complementares da Caixa de Ferramentas Terapêuticas TOD e conheça o jogo interativo Desafio Freio Rápido." },
      { property: "og:title", content: "Bônus interativos e coleções | TOD" },
      { property: "og:description", content: "Coleções complementares e o jogo interativo Desafio Freio Rápido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BonusPage,
});

function BonusPage() {
  return (
    <main id="topo">
      <PageIntro
        eyebrow="Seis bônus oficiais"
        title="Materiais para ampliar a sessão."
        description="Explore as coleções complementares. O Desafio Freio Rápido já pode ser aberto como experiência interativa; as demais coleções seguem em preparação."
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </PageIntro>
      <section className="section-space">
        <div className="mx-auto w-full max-w-[1100px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bonuses.map((bonus) => <BonusCard key={bonus.id} bonus={bonus} />)}
          </div>
        </div>
      </section>
    </main>
  );
}
