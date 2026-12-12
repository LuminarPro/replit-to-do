import { ArrowDownToLine, ArrowUpRight, BookOpen, ExternalLink } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { OfficialResourceMetadata } from "@/data/resources";
import { StatusBadge } from "@/components/status-badge";
import { protectedDocumentUrl } from "@/lib/protected-documents";

export function GuideCard({ resource }: { resource: OfficialResourceMetadata }) {
  return <article className="flex min-w-0 flex-col gap-3 rounded-[var(--radius-card)] border border-foreground/10 bg-paper p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:gap-5 sm:p-5">
    <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-foreground/10 bg-[#E9DCF5]"><BookOpen className="size-6 text-foreground/75" strokeWidth={1.5} aria-hidden="true"/></div>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-[.13em] text-coral-dark">Guia associado · {resource.id}</span><StatusBadge className="border-foreground/10 bg-background px-2 py-1 text-[9px]">Arquivo protegido</StatusBadge></div><h2 className="mt-2 font-display text-lg leading-tight text-foreground">{resource.name}</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">{resource.front}</p></div>
    <div className="flex shrink-0 flex-wrap gap-2">
      <a href={protectedDocumentUrl(resource.id, "guide")} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/15 px-3 text-xs font-bold text-foreground hover:bg-background"><ExternalLink className="size-4" aria-hidden="true"/>Abrir guia</a>
      <a href={protectedDocumentUrl(resource.id, "guide", true)} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-foreground px-3 text-xs font-bold text-background hover:opacity-90"><ArrowDownToLine className="size-4" aria-hidden="true"/>Baixar</a>
      <Link to="/recursos" search={{ recurso: resource.id }} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-foreground/15 px-3 text-xs font-bold text-foreground hover:bg-background">Recurso<ArrowUpRight className="size-4" aria-hidden="true"/></Link>
    </div>
  </article>;
}
