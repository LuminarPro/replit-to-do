import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { BonusCard } from "@/components/bonus-card";
import { PageIntro } from "@/components/page-intro";
import { bonuses } from "@/data/toolbox";

export const Route = createFileRoute("/bonus")({
  head: () => ({
    meta: [
      { title: "Bônus em preparação | TOD" },
      { name: "description", content: "Estrutura reservada aos seis bônus oficiais TOD, com nomes e conteúdos aguardando aprovação." },
      { property: "og:title", content: "Bônus em preparação | TOD" },
      { property: "og:description", content: "Seis espaços reservados na estrutura TOD. Nenhum conteúdo está liberado." },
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
        title="Seis espaços, nenhum conteúdo antecipado."
        description="Conheça os nomes e as capas oficiais das seis coleções complementares. O acesso aos materiais será liberado após as revisões necessárias."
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
