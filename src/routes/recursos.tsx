import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, FolderOpen, RotateCcw, SlidersHorizontal } from "lucide-react";

import { PageIntro } from "@/components/page-intro";
import { StatusBadge } from "@/components/status-badge";
import { fronts, moments, situations } from "@/data/toolbox";

interface ResourceSearch {
  momento?: string;
  situacao?: string;
  frente?: string;
}

export const Route = createFileRoute("/recursos")({
  validateSearch: (search: Record<string, unknown>): ResourceSearch => ({
    ...(typeof search["momento"] === "string" ? { momento: search["momento"] } : {}),
    ...(typeof search["situacao"] === "string" ? { situacao: search["situacao"] } : {}),
    ...(typeof search["frente"] === "string" ? { frente: search["frente"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Recursos em preparação | TOD" },
      { name: "description", content: "Estrutura e filtros do catálogo de 40 recursos TOD, atualmente em produção e revisão." },
      { property: "og:title", content: "Recursos em preparação | TOD" },
      { property: "og:description", content: "Explore os recortes do catálogo TOD. Nenhum recurso está liberado nesta versão." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/recursos" });
  const selectedMoment = moments.find((item) => item.id === search.momento);
  const selectedSituation = situations.find((item) => item.id === search.situacao);
  const selectedFront = fronts.find((item) => item.id === search.frente);
  const hasFilters = Boolean(selectedMoment || selectedSituation || selectedFront);

  const setFilter = (key: keyof ResourceSearch, value: string) => {
    void navigate({ search: (previous) => ({ ...previous, [key]: value }) });
  };

  return (
    <main id="topo">
      <PageIntro
        eyebrow="40 recursos oficiais"
        title="Um catálogo em construção, com navegação desde já."
        description="Os filtros abaixo organizam a estrutura do catálogo. Os nomes, arquivos e conteúdos dos recursos permanecem em produção e revisão."
      >
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Voltar ao início
        </Link>
      </PageIntro>

      <section className="section-space">
        <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 sm:px-8 lg:grid-cols-[320px_1fr] lg:px-12">
          <aside className="h-fit rounded-[28px] border border-foreground/10 bg-paper p-5 sm:p-6 lg:sticky lg:top-28" aria-label="Filtros do catálogo">
            <div className="flex items-center gap-3 border-b border-foreground/10 pb-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-coral-soft text-coral-dark">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-foreground">Filtrar estrutura</h2>
                <p className="mt-1 text-[11px] text-muted-foreground">Somente organização do catálogo</p>
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="text-xs font-bold uppercase tracking-[0.13em] text-muted-foreground">Momento</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {moments.map((moment) => (
                  <button
                    key={moment.id}
                    type="button"
                    aria-pressed={search.momento === moment.id}
                    onClick={() => setFilter("momento", moment.id)}
                    className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${search.momento === moment.id ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15 bg-background text-foreground hover:border-foreground/35"}`}
                  >
                    {moment.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="text-xs font-bold uppercase tracking-[0.13em] text-muted-foreground">Situação</legend>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">Rótulos neutros e provisórios; nunca uma recomendação clínica.</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {situations.map((situation) => (
                  <button
                    key={situation.id}
                    type="button"
                    aria-pressed={search.situacao === situation.id}
                    onClick={() => setFilter("situacao", situation.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-[11px] font-bold transition-colors ${search.situacao === situation.id ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15 bg-background text-foreground hover:border-foreground/35"}`}
                  >
                    {situation.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="text-xs font-bold uppercase tracking-[0.13em] text-muted-foreground">Frente</legend>
              <div className="mt-3 flex flex-col gap-2">
                {fronts.map((front) => (
                  <button
                    key={front.id}
                    type="button"
                    aria-pressed={search.frente === front.id}
                    onClick={() => setFilter("frente", front.id)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${search.frente === front.id ? "border-primary bg-primary text-primary-foreground" : "border-foreground/15 bg-background text-foreground hover:border-foreground/35"}`}
                  >
                    <span className="size-3 shrink-0 rounded-full border border-foreground/15" style={{ backgroundColor: front.color }} aria-hidden="true" />
                    {front.name}
                  </button>
                ))}
              </div>
            </fieldset>

            {hasFilters ? (
              <Link to="/recursos" search={{}} className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-coral-dark">
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Limpar filtros
              </Link>
            ) : null}
          </aside>

          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-coral-dark">Resultado da estrutura</p>
                <h2 className="mt-2 font-display text-3xl tracking-[-0.035em] text-foreground">Recursos em preparação</h2>
              </div>
              <StatusBadge>Aguardando aprovação</StatusBadge>
            </div>

            {hasFilters ? (
              <div className="mt-6 flex flex-wrap gap-2" aria-label="Filtros selecionados">
                {selectedMoment ? <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">Momento: {selectedMoment.label}</span> : null}
                {selectedSituation ? <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{selectedSituation.label}</span> : null}
                {selectedFront ? <span className="rounded-full px-3 py-1.5 text-xs font-semibold text-foreground" style={{ backgroundColor: selectedFront.color }}>{selectedFront.name}</span> : null}
              </div>
            ) : null}

            <div className="relative mt-6 flex min-h-[480px] flex-col items-center justify-center overflow-hidden rounded-[30px] border border-dashed border-foreground/20 bg-paper p-7 text-center sm:p-12">
              <div className="editorial-grid pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="relative max-w-md">
                <span className="mx-auto flex size-20 items-center justify-center rounded-[26px] bg-coral-soft text-coral-dark">
                  <FolderOpen className="size-8" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-7 font-display text-3xl leading-tight tracking-[-0.035em] text-foreground">O catálogo ainda não está disponível.</h3>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {hasFilters
                    ? "O recorte selecionado foi registrado apenas na navegação desta página. Seus recursos serão apresentados depois da produção, revisão e aprovação."
                    : "Selecione um momento, uma situação ou uma frente para navegar pela estrutura. Nenhum recurso ou conteúdo terapêutico está liberado."}
                </p>
                <StatusBadge className="mt-6">Conteúdo em produção e revisão</StatusBadge>
              </div>
            </div>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">A seleção de filtros não representa indicação, recomendação clínica ou liberação de material.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
