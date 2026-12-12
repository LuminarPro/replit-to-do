import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { GuideCard } from "@/components/guide-card";
import { fronts } from "@/data/toolbox";
import { officialResources } from "@/data/resources";

export const Route = createFileRoute("/guias-profissionais")({
  head: () => ({ meta: [{ title: "Guias profissionais | TOD" }, { name: "description", content: "Explore os 40 guias associados aos recursos oficiais, organizados por frente terapêutica." }] }),
  component: GuidesPage,
});

function GuidesPage() {
  const [query, setQuery] = useState("");
  const [front, setFront] = useState("");
  const entries = useMemo(() => officialResources.filter((resource) => {
    if (front && resource.front !== fronts.find((item) => item.id === front)?.name) return false;
    const q = query.trim().toLocaleLowerCase("pt-BR");
    return !q || [resource.name, resource.id, resource.front].some((value) => value.toLocaleLowerCase("pt-BR").includes(q));
  }), [query, front]);

  return <main className="mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)] py-7 sm:py-9">
    <header className="mb-6">
      <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-coral-dark">Biblioteca editorial</p>
      <h1 className="mt-1 font-display text-3xl font-semibold tracking-[-.04em] text-foreground sm:text-4xl">Guias profissionais</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Orientações associadas aos recursos para apoiar seleção, preparação, adaptação e uso profissional.</p>
    </header>
    <section className="mb-5 grid gap-3 rounded-2xl border border-foreground/10 bg-paper p-4 sm:grid-cols-[1fr_280px]">
      <label className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true"/><span className="sr-only">Buscar guia ou recurso relacionado</span><input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Buscar por recurso ou código" className="min-h-11 w-full rounded-xl border border-foreground/15 bg-background pl-10 pr-3 text-sm"/></label>
      <label className="text-[11px] font-semibold text-muted-foreground">Frente terapêutica<select value={front} onChange={(event) => setFront(event.currentTarget.value)} className="mt-1 block min-h-10 w-full rounded-xl border border-foreground/15 bg-background px-3 text-xs text-foreground"><option value="">Todas</option>{fronts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    </section>
    <p className="mb-4 text-xs text-muted-foreground" aria-live="polite">{entries.length} guias relacionados aos recursos oficiais</p>
    <div className="grid gap-3 xl:grid-cols-2">{entries.map((resource) => <GuideCard key={resource.id} resource={resource}/>)}</div>
    <p className="mt-5 flex items-start gap-2 rounded-xl border border-foreground/10 bg-paper p-3 text-[11px] leading-5 text-muted-foreground"><BookOpen className="mt-0.5 size-4 shrink-0 text-coral-dark" aria-hidden="true"/>Os guias são servidos pelo acesso protegido da biblioteca. Abra um guia somente depois de entrar na homologação.</p>
  </main>;
}
