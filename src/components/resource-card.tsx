import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Monitor, Printer } from "lucide-react";
import type { OfficialResourceMetadata } from "@/data/resources";
import { fronts } from "@/data/toolbox";
import { StatusBadge } from "@/components/status-badge";

export function ResourceCard({ resource }: { resource: OfficialResourceMetadata }) {
  const front = fronts.find((item) => item.name === resource.front);
  const ageText = resource.adaptationBands.map((age) => age + " anos").join(" · ");
  const preview = resource.id === "REC-01" ? "/interface-art/resources/REC-01.webp" : null;

  return <article className="group min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-foreground/10 bg-paper shadow-[var(--shadow-card)] transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
    <Link to="/recursos" search={{ frente: front?.id }} className="block focus-visible:outline-offset-[-4px]" aria-label={"Ver estrutura de " + resource.name}>
      <div className="relative flex aspect-[1.48] items-center justify-center overflow-hidden p-4 sm:p-5" style={{ backgroundColor: front?.hex ?? "var(--background)" }}>
        {preview ? <img src={preview} alt={"Prévia reduzida de " + resource.name} width={640} height={400} loading="lazy" className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]" /> : <div className="flex h-full w-full items-center justify-center rounded-[1.15rem] border border-foreground/10 bg-paper/45"><div className="max-w-[15rem] text-center"><span className="font-display text-3xl text-foreground/55">{resource.id}</span><p className="mt-2 text-xs font-semibold text-foreground/70">Prévia visual em preparação</p></div></div>}
      </div>
    </Link>
    <div className="p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-[.12em] text-muted-foreground">{resource.id}</span><StatusBadge className="border-foreground/10 bg-background px-2 py-1 text-[9px]">Em revisão</StatusBadge></div>
      <Link to="/recursos" search={{ frente: front?.id }} className="mt-2 block rounded-sm font-display text-xl font-semibold leading-tight tracking-[-.025em] text-foreground hover:text-coral-dark">{resource.name}</Link>
      <div className="mt-3 space-y-2 border-t border-foreground/10 pt-3 text-[11px] leading-4 text-muted-foreground">
        <p className="flex items-start gap-2"><span className="mt-1 size-2 shrink-0 rounded-full" style={{ backgroundColor: front?.hex }} aria-hidden="true" /><span>{resource.front}</span></p>
        <p className="flex flex-wrap gap-x-3 gap-y-1"><span>{ageText}</span><span aria-hidden="true">·</span><span>{resource.format}</span></p>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-foreground/10 pt-3">
        <span className="flex flex-wrap gap-2 text-[10px] text-muted-foreground" aria-label="Modos previstos conforme catálogo"><span className="inline-flex items-center gap-1"><Printer className="size-3" aria-hidden="true" />Impressão</span><span className="inline-flex items-center gap-1"><Monitor className="size-3" aria-hidden="true" />Visualização</span></span>
        <Link to="/guias-profissionais" aria-label={"Ver guia profissional de " + resource.name} className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-[10px] font-bold text-foreground hover:bg-background"><BookOpen className="size-3.5" aria-hidden="true" />Guia<ArrowUpRight className="size-3" aria-hidden="true" /></Link>
      </div>
    </div>
  </article>;
}
