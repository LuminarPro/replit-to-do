import { ArrowUpRight, BookOpen } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { OfficialResourceMetadata } from "@/data/resources";
import { StatusBadge } from "@/components/status-badge";

export function GuideCard({ resource }: { resource: OfficialResourceMetadata }) {
  return <article className="flex min-h-[172px] flex-col rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:gap-5 sm:p-5">
    <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-foreground/10" style={{backgroundColor:"#E9DCF5"}}><BookOpen className="size-7 text-foreground/75" strokeWidth={1.5} aria-hidden="true" /></div>
    <div className="min-w-0 flex-1 py-3 sm:py-0"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-[.13em] text-coral-dark">Guia · {resource.id}</span><StatusBadge className="border-foreground/10 bg-background px-2 py-1 text-[9px]">Em revisão</StatusBadge></div><h3 className="mt-2 font-display text-xl leading-tight text-foreground">Guia profissional relacionado</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">{resource.front} · Estrutura editorial associada a {resource.name}</p></div>
    <Link to="/guias-profissionais" className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start rounded-full border border-foreground/15 px-3 text-xs font-bold text-foreground hover:bg-background sm:self-center">Ver estrutura <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
  </article>;
}
