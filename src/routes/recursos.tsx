import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, RotateCcw, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { DetailLayout } from "@/components/layout-primitives";
import { ResourceCard } from "@/components/resource-card";
import { officialResources } from "@/data/resources";
import { fronts, moments, situations } from "@/data/toolbox";

interface ResourceSearch { frente?: string; situacao?: string; momento?: string; q?: string; idade?: string; tipo?: string; recurso?: string; }

export const Route = createFileRoute("/recursos")({
  validateSearch: (search: Record<string, unknown>): ResourceSearch => ({
    ...(typeof search.frente === "string" ? { frente: search.frente } : {}),
    ...(typeof search.situacao === "string" ? { situacao: search.situacao } : {}),
    ...(typeof search.momento === "string" ? { momento: search.momento } : {}),
    ...(typeof search.q === "string" ? { q: search.q } : {}),
    ...(typeof search.idade === "string" ? { idade: search.idade } : {}),
    ...(typeof search.tipo === "string" ? { tipo: search.tipo } : {}),
    ...(typeof search.recurso === "string" ? { recurso: search.recurso } : {}),
  }),
  head: () => ({ meta: [{ title: "Recursos terapêuticos | TOD" }, { name: "description", content: "Explore os 40 recursos oficiais por frente, idade, objetivo, situação e formato." }] }),
  component: ResourcesPage,
});

function ResourcesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/recursos" });
  const activeFront = fronts.find((front) => front.id === search.frente);
  const activeSituation = situations.find((item) => item.id === search.situacao);
  const activeMoment = moments.find((item) => item.id === search.momento);
  const activeResource = officialResources.find((item) => item.id === search.recurso);
  const setFilter = (key: keyof ResourceSearch, value: string) => { void navigate({ search: (previous) => ({ ...previous, [key]: value || undefined }) }); };
  const hasFilters = Boolean(search.frente || search.situacao || search.momento || search.q || search.idade || search.tipo);
  const situationIds = activeSituation ? new Set(activeSituation.resourceIds) : null;
  const filtered = officialResources.filter((resource) => {
    if (activeMoment) return false;
    if (activeFront && resource.front !== activeFront.name) return false;
    if (situationIds && !situationIds.has(resource.id)) return false;
    if (search.idade && !resource.adaptationBands.includes(search.idade)) return false;
    if (search.tipo && resource.format !== search.tipo) return false;
    if (search.q) {
      const query = search.q.trim().toLocaleLowerCase("pt-BR");
      if (query && ![resource.name, resource.front, resource.objective, resource.id, resource.format].some((value) => value.toLocaleLowerCase("pt-BR").includes(query))) return false;
    }
    return true;
  });
  const reset = () => { void navigate({ search: {} }); };

  if (activeResource) {
    const front = fronts.find((item) => item.name === activeResource.front);
    return <main className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-7 sm:py-10">
      <button type="button" onClick={() => setFilter("recurso", "")} className="mb-5 inline-flex min-h-9 items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true"/>Voltar ao catálogo</button>
      <DetailLayout gallery={<div className="rounded-[var(--radius-card)] border border-foreground/10 p-4 sm:p-6" style={{ backgroundColor: front?.hex }}><img src={"/interface-art/resources/" + activeResource.id + ".webp"} alt={"Prévia reduzida de " + activeResource.name} width={480} height={304} className="mx-auto aspect-[1.58] w-full max-w-3xl rounded-2xl object-cover"/><p className="mt-3 text-center text-[11px] text-foreground/70">Composição visual reduzida a partir do material oficial.</p></div>}>
        <div className="rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-extrabold uppercase tracking-[.14em] text-coral-dark">{activeResource.id}</span><span className="rounded-full border border-foreground/10 bg-background px-2.5 py-1 text-[9px] font-semibold text-muted-foreground">{activeResource.format}</span></div>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-.035em] text-foreground sm:text-4xl">{activeResource.name}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{activeResource.front} · {activeResource.adaptationBands.map((age) => age + " anos").join(" · ")}</p>
          <section className="mt-6 border-t border-foreground/10 pt-5"><h2 className="text-xs font-extrabold uppercase tracking-[.12em] text-muted-foreground">Objetivo descrito no catálogo</h2><p className="mt-2 text-sm leading-6 text-foreground">{activeResource.objective}</p></section>
          <section className="mt-5 border-t border-foreground/10 pt-5"><h2 className="text-xs font-extrabold uppercase tracking-[.12em] text-muted-foreground">Contexto de uso descrito no catálogo</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{activeResource.situations}</p></section>
          <section className="mt-6 rounded-2xl border border-foreground/10 bg-background p-4"><h2 className="font-display text-xl text-foreground">Escolha como utilizar</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">O arquivo integral ainda não está disponível nesta biblioteca. Esta tela apresenta somente metadados oficiais e uma prévia reduzida.</p><div className="mt-4 flex flex-wrap gap-2"><span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/15 bg-paper px-3 text-xs font-semibold text-muted-foreground"><ShieldCheck className="size-4" aria-hidden="true"/>Material para impressão · acesso protegido pendente</span><span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/15 bg-paper px-3 text-xs font-semibold text-muted-foreground"><BookOpen className="size-4" aria-hidden="true"/>Guia profissional · acesso protegido pendente</span></div></section>
        </div>
      </DetailLayout>
    </main>;
  }

  return <main id="topo" className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-7 sm:py-9">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-coral-dark">Biblioteca profissional</p><h1 className="mt-1 font-display text-3xl font-semibold tracking-[-.04em] text-foreground sm:text-4xl">Recursos terapêuticos</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Explore os materiais por frente, idade, objetivo e situação relacionada.</p></div><span className="rounded-full border border-foreground/10 bg-paper px-3 py-2 text-xs font-semibold text-muted-foreground">40 itens no catálogo oficial</span></header>
    <section aria-label="Busca e filtros" className="mb-5 rounded-2xl border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)]">
      <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/><span className="sr-only">Buscar recursos por nome, frente ou objetivo</span><input value={search.q ?? ""} onChange={(event) => setFilter("q", event.currentTarget.value)} placeholder="Buscar por nome, frente ou objetivo" className="min-h-11 w-full rounded-xl border border-foreground/15 bg-background pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-coral"/></label>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="text-[11px] font-semibold text-muted-foreground">Frente<select value={search.frente ?? ""} onChange={(event) => setFilter("frente", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground"><option value="">Todas</option>{fronts.map((front) => <option key={front.id} value={front.id}>{front.name}</option>)}</select></label>
        <label className="text-[11px] font-semibold text-muted-foreground">Faixa etária<select value={search.idade ?? ""} onChange={(event) => setFilter("idade", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground"><option value="">Todas</option>{["4–6", "7–9", "10–12"].map((age) => <option key={age} value={age}>{age} anos</option>)}</select></label>
        <label className="text-[11px] font-semibold text-muted-foreground">Tipo de material<select value={search.tipo ?? ""} onChange={(event) => setFilter("tipo", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground"><option value="">Todos</option>{["Jogo", "Baralho", "Atividade", "Recurso visual"].map((type) => <option key={type} value={type}>{type}</option>)}</select></label>
        <label className="text-[11px] font-semibold text-muted-foreground">Situação<select value={search.situacao ?? ""} onChange={(event) => setFilter("situacao", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground"><option value="">Todas</option>{situations.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-3"><p className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite"><SlidersHorizontal className="size-3.5" aria-hidden="true"/><strong className="text-foreground">{activeMoment ? 0 : filtered.length}</strong> recursos encontrados</p>{hasFilters && <button type="button" onClick={reset} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-coral-dark hover:bg-coral-soft"><RotateCcw className="size-3.5" aria-hidden="true"/>Limpar filtros</button>}</div>
      {activeMoment && <p className="mt-3 rounded-xl border border-amber-700/15 bg-[#FCEBC0]/45 px-3 py-2 text-xs leading-5 text-muted-foreground">O catálogo oficial ainda não relaciona recursos individuais a momentos da sessão. Por isso, este recorte não atribui materiais automaticamente.</p>}
      {activeSituation && <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Atalho de navegação do catálogo; não é uma recomendação clínica.</p>}
    </section>
    {hasFilters && <div className="mb-4 flex flex-wrap gap-2" aria-label="Filtros ativos">
      {activeFront && <button onClick={() => setFilter("frente", "")} className="rounded-full px-3 py-1.5 text-xs font-semibold text-foreground" style={{ backgroundColor: activeFront.hex }}>{activeFront.name} ×</button>}
      {activeSituation && <button onClick={() => setFilter("situacao", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{activeSituation.label} ×</button>}
      {search.idade && <button onClick={() => setFilter("idade", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{search.idade} anos ×</button>}
      {search.tipo && <button onClick={() => setFilter("tipo", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{search.tipo} ×</button>}
      {search.q && <button onClick={() => setFilter("q", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">Busca: {search.q} ×</button>}
      {activeMoment && <button onClick={() => setFilter("momento", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{activeMoment.label} ×</button>}
    </div>}
    {filtered.length ? <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{filtered.map((resource) => <ResourceCard key={resource.id} resource={resource}/>)}</div> : <div className="rounded-2xl border border-dashed border-foreground/20 bg-paper px-5 py-10 text-center"><h2 className="font-display text-2xl text-foreground">Nenhum recurso neste recorte</h2><p className="mt-2 text-sm text-muted-foreground">Altere ou limpe os filtros para explorar o catálogo.</p></div>}
    <p className="mt-5 rounded-xl border border-foreground/10 bg-paper/70 p-3 text-[11px] leading-5 text-muted-foreground">Os cards mostram metadados e prévias visuais reduzidas. Os arquivos completos ainda não estão conectados a um acesso protegido.</p>
  </main>;
}
