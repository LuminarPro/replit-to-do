import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Info,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { DetailLayout } from "@/components/layout-primitives";
import { ResourceCard } from "@/components/resource-card";
import { officialResources, type OfficialResourceMetadata } from "@/data/resources";
import { fronts, moments, situations } from "@/data/toolbox";
import { resourceArtworkSrc } from "@/data/resource-art";

interface ResourceSearch {
  frente?: string;
  situacao?: string;
  momento?: string;
  q?: string;
  idade?: string;
  tipo?: string;
  recurso?: string;
}

const previewViews = [
  { label: "Visão geral", position: "50% 50%", origin: "center", scale: 1 },
  { label: "Recorte à esquerda", position: "left center", origin: "left center", scale: 1.65 },
  { label: "Recorte central", position: "center", origin: "center", scale: 1.65 },
  { label: "Recorte à direita", position: "right center", origin: "right center", scale: 1.65 },
] as const;

export const Route = createFileRoute("/recursos")({
  validateSearch: (search: Record<string, unknown>): ResourceSearch => ({
    ...(typeof search["frente"] === "string" ? { frente: search["frente"] } : {}),
    ...(typeof search["situacao"] === "string" ? { situacao: search["situacao"] } : {}),
    ...(typeof search["momento"] === "string" ? { momento: search["momento"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["idade"] === "string" ? { idade: search["idade"] } : {}),
    ...(typeof search["tipo"] === "string" ? { tipo: search["tipo"] } : {}),
    ...(typeof search["recurso"] === "string" ? { recurso: search["recurso"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Recursos terapêuticos | TOD" },
      { name: "description", content: "Explore os 40 recursos oficiais por frente, idade, objetivo, situação e formato." },
    ],
  }),
  component: ResourcesPage,
});

function ResourcePreviewGallery({
  resource,
  frontColor,
}: {
  resource: OfficialResourceMetadata;
  frontColor: string | undefined;
}) {
  const [activeView, setActiveView] = useState(0);
  const view = previewViews[activeView] ?? previewViews[0];
  const imageSrc = resourceArtworkSrc(resource.id);

  return (
    <figure className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/10 p-3 shadow-[var(--shadow-card)] sm:p-5" style={{ backgroundColor: frontColor ?? "var(--paper)" }}>
      <div className="relative isolate flex aspect-[1.58] items-center justify-center overflow-hidden rounded-[1.25rem] border border-white/80 bg-paper/80 p-3 sm:p-5">
        <div className="absolute -left-10 -top-10 size-40 rounded-full bg-white/55 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-16 -right-8 size-48 rounded-full bg-white/55 blur-2xl" aria-hidden="true" />
        <div className="absolute inset-x-8 inset-y-5 rotate-[-2deg] rounded-[1.2rem] border border-white/90 bg-white/55 shadow-sm" aria-hidden="true" />
        <div className="relative z-10 h-full w-full min-h-0 overflow-hidden rounded-[1rem] border-[5px] border-white bg-paper shadow-[0_16px_38px_-22px_rgba(32,56,75,.5)]">
          <img
            src={imageSrc}
            alt={"Prévia ilustrativa reduzida de " + resource.name}
            width={480}
            height={304}
            className="h-full w-full object-cover transition-transform duration-200"
            style={{ objectPosition: view.position, transformOrigin: view.origin, transform: "scale(" + view.scale + ")" }}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2" aria-label="Recortes da prévia">
        {previewViews.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-label={item.label}
            aria-pressed={activeView === index}
            onClick={() => setActiveView(index)}
            className={"relative aspect-[1.58] min-h-11 w-full overflow-hidden rounded-xl border-2 bg-paper p-1 transition focus-visible:outline-offset-2 " + (activeView === index ? "border-coral shadow-sm" : "border-white/80 hover:border-foreground/20")}
          >
            <img
              src={imageSrc}
              alt=""
              width={480}
              height={304}
              className="h-full w-full rounded-lg object-cover"
              style={{ objectPosition: item.position, transformOrigin: item.origin, transform: "scale(" + item.scale + ")" }}
              loading="lazy"
              decoding="async"
            />
          </button>
        ))}
      </div>
      <figcaption className="mt-3 flex items-start gap-2 px-1 text-[11px] leading-5 text-foreground/75">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Recortes visuais do material aprovado. O arquivo completo não é exibido nesta prévia.
      </figcaption>
    </figure>
  );
}

function ResourceAccessOption({
  icon: Icon,
  title,
  detail,
}: {
  icon: typeof Printer;
  title: string;
  detail: string;
}) {
  return (
    <div
      aria-disabled="true"
      className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-background/75 px-3 py-3 sm:px-4"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-coral-dark shadow-sm">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-foreground">{title}</span>
        <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">{detail}</span>
      </span>
      <ShieldCheck className="size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />
    </div>
  );
}

function ResourceDetailPage({
  resource,
  frontColor,
  onBack,
}: {
  resource: OfficialResourceMetadata;
  frontColor: string | undefined;
  onBack: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-5 sm:py-7">
      <nav aria-label="Caminho da página" className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
        <button type="button" onClick={onBack} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/10 bg-paper px-3 font-semibold text-foreground transition hover:bg-white">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Recursos
        </button>
        <span aria-hidden="true">/</span>
        <span className="truncate">{resource.name}</span>
      </nav>

      <DetailLayout
        className="gap-4 lg:grid-cols-[minmax(0,1.12fr)_minmax(340px,.88fr)] xl:gap-6"
        gallery={<ResourcePreviewGallery resource={resource} frontColor={frontColor} />}
      >
        <section className="rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-5 shadow-[var(--shadow-card)] sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.12em]" style={{ backgroundColor: frontColor ?? "var(--secondary)" }}>
              {resource.front}
            </span>
            <span className="rounded-full border border-foreground/10 bg-background px-3 py-1.5 text-[10px] font-bold text-muted-foreground">{resource.id}</span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold leading-[1.05] tracking-[-.035em] text-foreground sm:text-4xl">
            {resource.name}
          </h1>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/10 bg-background px-3 text-xs font-semibold text-foreground">
              <FileText className="size-4 text-coral-dark" aria-hidden="true" />
              {resource.format}
            </span>
            <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-foreground/10 bg-background px-3 text-xs font-semibold text-foreground">
              <BookOpen className="size-4 text-coral-dark" aria-hidden="true" />
              {resource.commercialAge}
            </span>
          </div>

          <section className="mt-6 border-t border-foreground/10 pt-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-foreground sm:text-2xl">Escolha como utilizar</h2>
              <span className="text-[10px] font-bold uppercase tracking-[.1em] text-muted-foreground">Acesso</span>
            </div>
            <div className="grid gap-2">
              <ResourceAccessOption icon={Printer} title="Material em PDF" detail="Arquivo completo ainda não disponível na biblioteca." />
              <ResourceAccessOption icon={BookOpen} title="Guia profissional" detail="Conteúdo integral ainda não disponível na biblioteca." />
            </div>
          </section>
          <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
            A prévia reúne apenas recortes visuais reduzidos; os arquivos integrais permanecem fora do bundle público.
          </p>
        </section>
      </DetailLayout>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-5 sm:p-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-coral-dark">Sobre o material</p>
          <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-foreground">O que o material propõe</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{resource.objective}</p>
        </section>
        <section className="rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-5 sm:p-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-coral-dark">No contexto do atendimento</p>
          <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-foreground">Contexto descrito no catálogo</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{resource.situations}</p>
        </section>
      </div>
    </main>
  );
}

function ResourcesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/recursos" });
  const activeFront = fronts.find((front) => front.id === search["frente"]);
  const activeSituation = situations.find((item) => item.id === search["situacao"]);
  const activeMoment = moments.find((item) => item.id === search["momento"]);
  const activeResource = officialResources.find((item) => item.id === search["recurso"]);
  const setFilter = (key: keyof ResourceSearch, value: string) => {
    void navigate({ search: (previous) => ({ ...previous, [key]: value || undefined }) });
  };
  const hasFilters = Boolean(search["frente"] || search["situacao"] || search["momento"] || search["q"] || search["idade"] || search["tipo"]);
  const situationIds = activeSituation ? new Set(activeSituation.resourceIds) : null;
  const filtered = officialResources.filter((resource) => {
    if (activeMoment) return false;
    if (activeFront && resource.front !== activeFront.name) return false;
    if (situationIds && !situationIds.has(resource.id)) return false;
    if (search["idade"] && !resource.adaptationBands.includes(search["idade"])) return false;
    if (search["tipo"] && resource.format !== search["tipo"]) return false;
    if (search["q"]) {
      const query = search["q"].trim().toLocaleLowerCase("pt-BR");
      if (query && ![resource.name, resource.front, resource.objective, resource.id, resource.format].some((value) => value.toLocaleLowerCase("pt-BR").includes(query))) return false;
    }
    return true;
  });
  const reset = () => { void navigate({ search: {} }); };

  if (activeResource) {
    const front = fronts.find((item) => item.name === activeResource.front);
    return <ResourceDetailPage resource={activeResource} frontColor={front?.hex} onBack={() => setFilter("recurso", "")} />;
  }

  return (
    <main id="topo" className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-7 sm:py-9">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-coral-dark">Biblioteca profissional</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-[-.04em] text-foreground sm:text-4xl">Recursos terapêuticos</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Explore os materiais por frente, idade, objetivo e situação relacionada.</p>
        </div>
        <span className="rounded-full border border-foreground/10 bg-paper px-3 py-2 text-xs font-semibold text-muted-foreground">40 itens no catálogo oficial</span>
      </header>

      <section aria-label="Busca e filtros" className="mb-5 rounded-2xl border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Buscar recursos por nome, frente ou objetivo</span>
          <input value={search["q"] ?? ""} onChange={(event) => setFilter("q", event.currentTarget.value)} placeholder="Buscar por nome, frente ou objetivo" className="min-h-11 w-full rounded-xl border border-foreground/15 bg-background pl-10 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-coral" />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="text-[11px] font-semibold text-muted-foreground">Frente
            <select value={search["frente"] ?? ""} onChange={(event) => setFilter("frente", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground">
              <option value="">Todas</option>{fronts.map((front) => <option key={front.id} value={front.id}>{front.name}</option>)}
            </select>
          </label>
          <label className="text-[11px] font-semibold text-muted-foreground">Faixa etária
            <select value={search["idade"] ?? ""} onChange={(event) => setFilter("idade", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground">
              <option value="">Todas</option>{["4–6", "7–9", "10–12"].map((age) => <option key={age} value={age}>{age} anos</option>)}
            </select>
          </label>
          <label className="text-[11px] font-semibold text-muted-foreground">Tipo de material
            <select value={search["tipo"] ?? ""} onChange={(event) => setFilter("tipo", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground">
              <option value="">Todos</option>{["Jogo", "Baralho", "Atividade", "Recurso visual"].map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label className="text-[11px] font-semibold text-muted-foreground">Situação
            <select value={search["situacao"] ?? ""} onChange={(event) => setFilter("situacao", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground">
              <option value="">Todas</option>{situations.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-3">
          <p className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" /><strong className="text-foreground">{activeMoment ? 0 : filtered.length}</strong> recursos encontrados
          </p>
          {hasFilters && <button type="button" onClick={reset} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-coral-dark hover:bg-coral-soft"><RotateCcw className="size-3.5" aria-hidden="true" />Limpar filtros</button>}
        </div>
        {activeMoment && <p className="mt-3 rounded-xl border border-amber-700/15 bg-[#FCEBC0]/45 px-3 py-2 text-xs leading-5 text-muted-foreground">O catálogo oficial ainda não relaciona recursos individuais a momentos da sessão. Por isso, este recorte não atribui materiais automaticamente.</p>}
        {activeSituation && <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Atalho de navegação do catálogo; não é uma recomendação clínica.</p>}
      </section>

      {hasFilters && <div className="mb-4 flex flex-wrap gap-2" aria-label="Filtros ativos">
        {activeFront && <button onClick={() => setFilter("frente", "")} className="rounded-full px-3 py-1.5 text-xs font-semibold text-foreground" style={{ backgroundColor: activeFront.hex }}>{activeFront.name} ×</button>}
        {activeSituation && <button onClick={() => setFilter("situacao", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{activeSituation.label} ×</button>}
        {search["idade"] && <button onClick={() => setFilter("idade", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{search["idade"]} anos ×</button>}
        {search["tipo"] && <button onClick={() => setFilter("tipo", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{search["tipo"]} ×</button>}
        {search["q"] && <button onClick={() => setFilter("q", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">Busca: {search["q"]} ×</button>}
        {activeMoment && <button onClick={() => setFilter("momento", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{activeMoment.label} ×</button>}
      </div>}

      {filtered.length
        ? <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{filtered.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}</div>
        : <div className="rounded-2xl border border-dashed border-foreground/20 bg-paper px-5 py-10 text-center"><h2 className="font-display text-2xl text-foreground">Nenhum recurso neste recorte</h2><p className="mt-2 text-sm text-muted-foreground">Altere ou limpe os filtros para explorar o catálogo.</p></div>}
      <p className="mt-5 rounded-xl border border-foreground/10 bg-paper/70 p-3 text-[11px] leading-5 text-muted-foreground">Os cards mostram metadados oficiais e prévias visuais reduzidas. Os arquivos completos ainda não estão conectados a um acesso protegido.</p>
    </main>
  );
}
