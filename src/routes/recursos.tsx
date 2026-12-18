import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Info,
  Monitor,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { DetailLayout } from "@/components/layout-primitives";
import { ResourceCard } from "@/components/resource-card";
import { ResourceModeIcons } from "@/components/resource-mode-icons";
import { ResourceUsageOptions } from "@/components/resource-usage-options";
import { officialResources, type OfficialResourceMetadata } from "@/data/resources";
import { fronts, moments, situations } from "@/data/toolbox";
import { resourceArtworkSrc } from "@/data/resource-art";
import { Rec34Interactive } from "@/components/rec34-interactive";
import { FillableWorksheet } from "@/components/fillable-worksheet";
import { ScreenPresentation } from "@/components/screen-presentation";
import { DigitalDeck } from "@/components/digital-deck";
import { protectedDocumentUrl } from "@/lib/protected-documents";
import { partitionResourcesByAge } from "@/data/age-classification";

const digitalDeckIds = new Set(["REC-01", "REC-06", "REC-09", "REC-15", "REC-17", "REC-21", "REC-25", "REC-33", "REC-35", "REC-38"]);

interface ResourceSearch {
  frente?: string;
  situacao?: string;
  momento?: string;
  q?: string;
  idade?: string;
  tipo?: string;
  recurso?: string;
  modo?: string;
  somentePrioritarios?: string;
  uso?: string;
  semImpressora?: string;
}

export const Route = createFileRoute("/recursos")({
  validateSearch: (search: Record<string, unknown>): ResourceSearch => ({
    ...(typeof search["frente"] === "string" ? { frente: search["frente"] } : {}),
    ...(typeof search["situacao"] === "string" ? { situacao: search["situacao"] } : {}),
    ...(typeof search["momento"] === "string" ? { momento: search["momento"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["idade"] === "string" ? { idade: search["idade"] } : {}),
    ...(typeof search["tipo"] === "string" ? { tipo: search["tipo"] } : {}),
    ...(typeof search["recurso"] === "string" ? { recurso: search["recurso"] } : {}),
    ...(typeof search["modo"] === "string" ? { modo: search["modo"] } : {}),
    ...(typeof search["somentePrioritarios"] === "string" ? { somentePrioritarios: search["somentePrioritarios"] } : {}),
    ...(typeof search["uso"] === "string" ? { uso: search["uso"] } : {}),
    ...(typeof search["semImpressora"] === "string" ? { semImpressora: search["semImpressora"] } : {}),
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
  const imageSrc = resourceArtworkSrc(resource.id);

  return (
    <figure className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/10 p-3 shadow-[var(--shadow-card)] sm:p-5" style={{ backgroundColor: frontColor ?? "var(--paper)" }}>
      <div className="relative isolate mx-auto flex aspect-[1.58] max-h-[360px] items-center justify-center overflow-hidden rounded-[1.25rem] border border-white/80 bg-paper/80 p-3 sm:p-5">
        <div className="absolute -left-10 -top-10 size-40 rounded-full bg-white/55 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-16 -right-8 size-48 rounded-full bg-white/55 blur-2xl" aria-hidden="true" />
        <div className="absolute inset-x-8 inset-y-5 rotate-[-2deg] rounded-[1.2rem] border border-white/90 bg-white/55 shadow-sm" aria-hidden="true" />
        <div className="relative z-10 h-full w-full overflow-hidden rounded-[1rem] border-[5px] border-white bg-paper shadow-[0_16px_38px_-22px_rgba(32,56,75,.5)]">
          <img
            src={imageSrc}
            alt={"Prévia visual reduzida de " + resource.name}
            width={480}
            height={304}
            className="h-full w-full object-contain"
          />
        </div>
      </div>
      <figcaption className="mt-3 px-1 text-[11px] leading-5 text-foreground/75">
        Prévia visual reduzida do material. O arquivo completo não é exibido aqui.
      </figcaption>
    </figure>
  );
}

function ResourceAccessOption({
  icon: Icon, title, detail, href, downloadHref, downloadLabel,
}: {
  icon: typeof Printer; title: string; detail: string; href: string; downloadHref: string; downloadLabel: string;
}) {
  return (
    <div className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-background/75 px-3 py-3 sm:px-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-coral-dark shadow-sm"><Icon className="size-5" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-foreground">{title}</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">{detail}</span></span>
      <div className="flex shrink-0 items-center gap-2">
        <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center rounded-full border border-foreground/15 px-3 text-[11px] font-bold text-foreground hover:bg-paper">Abrir</a>
        <a href={downloadHref} className="inline-flex min-h-9 items-center rounded-full bg-foreground px-3 text-[11px] font-bold text-background hover:opacity-90">{downloadLabel}</a>
      </div>
      <ShieldCheck className="hidden size-4 shrink-0 text-muted-foreground/70 sm:block" aria-label="Acesso protegido" />
    </div>
  );
}

function ResourceDetailPage({
  resource,
  frontColor,
  onBack,
  onStartDigital,
  onFillWorksheet,
  onUseOnScreen,
}: {
  resource: OfficialResourceMetadata;
  frontColor: string | undefined;
  onBack: () => void;
  onStartDigital: () => void;
  onFillWorksheet: () => void;
  onUseOnScreen: () => void;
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
          <div className="mt-4 rounded-xl border border-foreground/10 bg-background/70 p-3 text-xs leading-5 text-muted-foreground">
            <p><strong className="text-foreground">Faixa prioritária:</strong> {resource.commercialAge}</p>
            {resource.adaptationBands.length > 0 && <p className="mt-1"><strong className="text-foreground">Também utilizável com adaptação:</strong> {resource.adaptationBands.join(", ")} anos</p>}
            <p className="mt-2">{resource.ageClassificationRationale}</p>
            {resource.ageAdaptationInstructions && <p className="mt-2">{resource.ageAdaptationInstructions}</p>}
            <p className="mt-2">A faixa é uma orientação de adequação do material; não limita o acesso nem substitui a avaliação profissional.</p>
          </div>

          <section className="mt-6 border-t border-foreground/10 pt-5">
            {resource.useModes.includes("apoio_visual_tela") ? (
              <ResourceUsageOptions resource={resource} />
            ) : (
              <div className="mb-3 grid gap-2">
                <h2 className="font-display text-xl font-semibold text-foreground sm:text-2xl">Escolha como utilizar</h2>
                <ResourceModeIcons resource={resource} />
                {resource.useModes.length > 1 && <p className="text-[10px] leading-4 text-muted-foreground">{resource.useModes.includes("hibrido_impresso_e_tela") ? "O modo híbrido exige papel e tela ao mesmo tempo. As demais opções podem ser escolhidas separadamente." : "Escolha uma das formas disponíveis; papel e tela são alternativas, não precisam ser usados juntos."}</p>}
              </div>
            )}
            <div className="grid gap-2">
              <ResourceAccessOption icon={Printer} title="Material em PDF" detail="Arquivo oficial servido pelo acesso protegido." href={protectedDocumentUrl(resource.id, "resource")} downloadHref={protectedDocumentUrl(resource.id, "resource", true)} downloadLabel="Baixar PDF" />
              <ResourceAccessOption icon={BookOpen} title="Guia profissional" detail="Guia oficial servido pelo acesso protegido." href={protectedDocumentUrl(resource.id, "guide")} downloadHref={protectedDocumentUrl(resource.id, "guide", true)} downloadLabel="Baixar guia" />
              {digitalDeckIds.has(resource.id) && (
                <button type="button" onClick={onStartDigital} className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-[#E9DCF5]/55 px-3 py-3 text-left transition hover:bg-[#E9DCF5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:px-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-foreground shadow-sm"><Monitor className="size-5" aria-hidden="true" /></span>
                  <span><span className="block text-sm font-bold text-foreground">Usar baralho digital</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">Abra uma carta oficial por vez para escolher, apontar ou conversar. A escolha não é registrada.</span></span>
                </button>
              )}
              {["REC-10", "REC-13", "REC-27"].includes(resource.id) && (
                <button type="button" onClick={onStartDigital} className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-[#E9DCF5]/65 px-3 py-3 text-left transition hover:bg-[#E9DCF5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:px-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-foreground shadow-sm"><Monitor className="size-5" aria-hidden="true" /></span>
                  <span><span className="block text-sm font-bold text-foreground">{resource.id === "REC-13" ? "Explorar a roda na tela" : resource.id === "REC-10" ? "Usar o termômetro na tela" : "Escolher uma ação na tela"}</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">{resource.id === "REC-13" ? "Selecione uma possibilidade no próprio recurso, troque de ideia ou passe. Nada fica registrado." : resource.id === "REC-10" ? "Indique uma faixa opcional e, se quiser, escolha formas de apoio. Nada é avaliado ou registrado." : "Escolha pausar, escolher ou seguir/encerrar; você também pode passar. Nada fica registrado."}</span></span>
                </button>
              )}
              {resource.useModes.includes("apoio_visual_tela") && (
                <button type="button" onClick={onUseOnScreen} className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-[#EAF5F3] px-3 py-3 text-left transition hover:bg-[#D8ECE9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:px-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#285D5A] shadow-sm"><Monitor className="size-5" aria-hidden="true" /></span>
                  <span><span className="block text-sm font-bold text-foreground">Apresentar PDF na tela</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">Abra o PDF oficial para apresentar.</span></span>
                </button>
              )}
              {["REC-07", "REC-11", "REC-32"].includes(resource.id) && (
                <button type="button" onClick={onFillWorksheet} className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-[#E9DCF5]/65 px-3 py-3 text-left transition hover:bg-[#E9DCF5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:px-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-foreground shadow-sm"><Monitor className="size-5" aria-hidden="true" /></span>
                  <span><span className="block text-sm font-bold text-foreground">Preencher na tela</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">Escreva, desenhe ou marque opções. Ao sair, tudo é apagado; imprima ou salve em PDF para guardar.</span></span>
                </button>
              )}
              {resource.id === "REC-34" && (
                <button type="button" onClick={onStartDigital} className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-foreground/10 bg-[#DDF0DF]/65 px-3 py-3 text-left transition hover:bg-[#DDF0DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral sm:px-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#286B68] shadow-sm"><Monitor className="size-5" aria-hidden="true" /></span>
                  <span><span className="block text-sm font-bold text-foreground">Usar na tela</span><span className="mt-1 block text-[11px] leading-4 text-muted-foreground">Prepare até quatro atividades; a criança escolhe, sugere outra ou passa. Nada fica registrado.</span></span>
                </button>
              )}
            </div>
            {!resource.useModes.includes("apoio_visual_tela") && <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
              {resource.printerlessPlatformAvailable ? (resource.useModes.includes("digital_interativo") || resource.useModes.includes("preenchimento_digital") ? "A opção digital está disponível e pode ser usada sem impressão." : "O PDF pode ser usado na tela como apoio visual, sem impressão, conforme a orientação do material.") : resource.printerlessSuitable ? "O material é adequado para uso na tela, mas ainda não está disponível nesta biblioteca." : resource.id === "REC-02" ? "Para jogar, imprima o tabuleiro, as cartas e as fichas." : "A mecânica integral depende do material impresso."}
            </p>}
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

function ResourceGrid({ resources }: { resources: OfficialResourceMetadata[] }) {
  return <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{resources.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}</div>;
}

function ResourceAgeSection({ title, description, resources }: { title: string; description: string; resources: OfficialResourceMetadata[] }) {
  if (resources.length === 0) return null;
  return <section className="mb-7" aria-label={title}>
    <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <div><h2 className="font-display text-2xl font-semibold text-foreground">{title}</h2><p className="mt-1 text-xs text-muted-foreground">{description}</p></div>
      <span className="text-xs font-semibold text-muted-foreground">{resources.length} {resources.length === 1 ? "recurso" : "recursos"}</span>
    </header>
    <ResourceGrid resources={resources} />
  </section>;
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
  const hasFilters = Boolean(search["frente"] || search["situacao"] || search["momento"] || search["q"] || search["idade"] || search["tipo"] || search["somentePrioritarios"] || search["uso"] || search["semImpressora"]);
  const situationIds = activeSituation ? new Set(activeSituation.resourceIds) : null;
  const filtered = officialResources.filter((resource) => {
    if (activeFront && resource.front !== activeFront.name) return false;
    if (situationIds && !situationIds.has(resource.id)) return false;
    if (search["tipo"] && resource.format !== search["tipo"]) return false;
    if (search["uso"] && !resource.useModes.includes(search["uso"] as OfficialResourceMetadata["useModes"][number])) return false;
    if (search["semImpressora"] === "true" && !resource.printerlessPlatformAvailable) return false;
    if (search["q"]) {
      const query = search["q"].trim().toLocaleLowerCase("pt-BR");
      if (query && ![resource.name, resource.front, resource.objective, resource.id, resource.format].some((value) => value.toLocaleLowerCase("pt-BR").includes(query))) return false;
    }
    return true;
  });
  const ageGroups = search["idade"] ? partitionResourcesByAge(filtered, search["idade"]) : null;
  const onlyPriority = search["somentePrioritarios"] === "true";
  const visibleResources = ageGroups
    ? onlyPriority ? ageGroups.priority : [...ageGroups.priority, ...ageGroups.adaptable, ...ageGroups.neutral]
    : filtered;
  const reset = () => { void navigate({ search: {} }); };

  if (activeResource) {
    const front = fronts.find((item) => item.name === activeResource.front);
    if (search["modo"] === "apresentar" || (["REC-10", "REC-13", "REC-27"].includes(activeResource.id) && search["modo"] === "interativo")) {
      return <ScreenPresentation resource={activeResource} onBack={() => setFilter("modo", "")} />;
    }
    if (digitalDeckIds.has(activeResource.id) && search["modo"] === "baralho") {
      return <DigitalDeck resource={activeResource} onBack={() => setFilter("modo", "")} />;
    }
    if (["REC-07", "REC-11", "REC-32"].includes(activeResource.id) && search["modo"] === "preencher") {
      return <FillableWorksheet resource={activeResource} onBack={() => setFilter("modo", "")} />;
    }
    if (activeResource.id === "REC-34" && search["modo"] === "interativo") {
      return <Rec34Interactive onBack={() => setFilter("modo", "")} />;
    }
    return <ResourceDetailPage resource={activeResource} frontColor={front?.hex} onBack={() => setFilter("recurso", "")} onStartDigital={() => setFilter("modo", digitalDeckIds.has(activeResource.id) ? "baralho" : "interativo")} onFillWorksheet={() => setFilter("modo", "preencher")} onUseOnScreen={() => setFilter("modo", "apresentar")} />;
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
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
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
          <label className="text-[11px] font-semibold text-muted-foreground">Modo de utilização
            <select value={search["uso"] ?? ""} onChange={(event) => setFilter("uso", event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground">
              <option value="">Todos</option><option value="impresso">Impresso</option><option value="apoio_visual_tela">Apoio visual na tela</option><option value="digital_interativo">Digital interativo</option><option value="preenchimento_digital">Preenchimento digital</option><option value="hibrido_impresso_e_tela">Híbrido — impresso + tela juntos</option>
            </select>
            <span className="mt-1 block text-[10px] font-normal leading-4">O modo híbrido só se aplica quando papel e tela são usados juntos.</span>
          </label>
        </div>
        <label className="mt-3 flex min-h-10 items-center gap-2 rounded-xl border border-[#B8D9D7] bg-[#EAF5F3] px-3 text-xs font-semibold text-foreground"><input type="checkbox" checked={search["semImpressora"] === "true"} onChange={(event) => setFilter("semImpressora", event.currentTarget.checked ? "true" : "")} className="size-4 accent-[var(--coral)]" />Utilizar sem impressora <span className="ml-auto text-[10px] font-normal text-muted-foreground">mostra só o que está operacional</span></label>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-foreground/10 pt-3">
          <p className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" /><strong className="text-foreground">{visibleResources.length}</strong> recursos encontrados
          </p>
          {hasFilters && <button type="button" onClick={reset} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-coral-dark hover:bg-coral-soft"><RotateCcw className="size-3.5" aria-hidden="true" />Limpar filtros</button>}
        </div>
        {activeMoment && <p className="mt-3 rounded-xl border border-amber-700/15 bg-[#FCEBC0]/45 px-3 py-2 text-xs leading-5 text-muted-foreground">O catálogo oficial ainda não relaciona recursos individuais a momentos da sessão; os demais filtros continuam aplicados sem presumir essa relação.</p>}
        {activeSituation && <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Atalho de navegação do catálogo; não é uma recomendação clínica.</p>}
        {search["idade"] && <label className="mt-3 flex min-h-10 items-center gap-2 text-xs font-semibold text-foreground"><input type="checkbox" checked={onlyPriority} onChange={(event) => setFilter("somentePrioritarios", event.currentTarget.checked ? "true" : "")} className="size-4 accent-[var(--coral)]" />Mostrar somente recursos prioritários para {search["idade"]} anos</label>}
      </section>

      {hasFilters && <div className="mb-4 flex flex-wrap gap-2" aria-label="Filtros ativos">
        {activeFront && <button onClick={() => setFilter("frente", "")} className="rounded-full px-3 py-1.5 text-xs font-semibold text-foreground" style={{ backgroundColor: activeFront.hex }}>{activeFront.name} ×</button>}
        {activeSituation && <button onClick={() => setFilter("situacao", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{activeSituation.label} ×</button>}
        {search["idade"] && <button onClick={() => setFilter("idade", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{search["idade"]} anos ×</button>}
        {search["tipo"] && <button onClick={() => setFilter("tipo", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{search["tipo"]} ×</button>}
        {search["uso"] && <button onClick={() => setFilter("uso", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{({impresso:"Impresso",apoio_visual_tela:"Apoio visual na tela",digital_interativo:"Digital interativo",preenchimento_digital:"Preenchimento digital",hibrido_impresso_e_tela:"Híbrido — impresso + tela juntos"} as Record<string,string>)[search["uso"]] ?? search["uso"]} ×</button>}
        {search["semImpressora"] === "true" && <button onClick={() => setFilter("semImpressora", "")} className="rounded-full bg-[#EAF5F3] px-3 py-1.5 text-xs font-semibold text-foreground">Utilizar sem impressora ×</button>}
        {search["q"] && <button onClick={() => setFilter("q", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">Busca: {search["q"]} ×</button>}
        {activeMoment && <button onClick={() => setFilter("momento", "")} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground">{activeMoment.label} ×</button>}
      </div>}

      {visibleResources.length ? (ageGroups && !onlyPriority ? <><ResourceAgeSection title="Prioritários para esta faixa" description="Estrutura do material alinhada a esta faixa etária." resources={ageGroups.priority} /><ResourceAgeSection title="Utilizáveis com adaptação" description="Podem ser considerados com os ajustes descritos no material e no guia." resources={ageGroups.adaptable} /><ResourceAgeSection title="Faixa etária neutra" description="O catálogo não define prioridade etária específica." resources={ageGroups.neutral} /></> : <ResourceGrid resources={visibleResources} />) : <div className="rounded-2xl border border-dashed border-foreground/20 bg-paper px-5 py-10 text-center"><h2 className="font-display text-2xl text-foreground">Nenhum recurso neste recorte</h2><p className="mt-2 text-sm text-muted-foreground">Altere ou limpe os filtros para explorar o catálogo.</p></div>}
      <p className="mt-5 rounded-xl border border-foreground/10 bg-paper/70 p-3 text-[11px] leading-5 text-muted-foreground">Os modos separam alternativas de uso do uso híbrido: só o híbrido exige papel e tela ao mesmo tempo. “Utilizar sem impressora” reúne materiais adequados e disponíveis para condução integral na tela.</p>
    </main>
  );
}
