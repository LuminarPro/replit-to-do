import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import type { Front } from "@/data/toolbox";
import { officialResources } from "@/data/resources";

export function FrontCard({ front }: { front: Front }) {
  const resourceCount = officialResources.filter((resource) => resource.front.startsWith(front.name)).length;
  return <article className="group flex min-h-[286px] flex-col overflow-hidden rounded-[24px] border border-foreground/10 transition-transform duration-300 hover:-translate-y-1 sm:min-h-[320px] sm:rounded-[28px]" style={{ backgroundColor: front.hex }}>
    <div className="flex items-center justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5"><span className="text-[10px] font-extrabold tracking-[0.12em] text-foreground/60 sm:text-xs sm:tracking-[0.16em]">FRENTE {front.number}</span><StatusBadge className="border-foreground/10 bg-paper/55 px-2 py-1 text-[9px]">Disponível no catálogo</StatusBadge></div>
    <img src={"/interface-art/fronts/" + front.artwork} alt="" className="mx-auto h-32 w-full px-3 py-2 object-contain sm:h-40 sm:px-5" width={520} height={340} loading="lazy"/>
    <div className="mt-auto border-t border-foreground/10 bg-paper/45 p-4 sm:p-6"><h3 className="font-display text-[1.2rem] leading-[1.08] tracking-[-0.03em] text-foreground sm:text-[1.65rem]">{front.name}</h3><p className="mt-2 text-xs text-muted-foreground">{resourceCount} recursos na estrutura oficial</p><Link to="/recursos" search={{ frente: front.id }} className="mt-3 inline-flex min-h-10 items-center gap-2 text-[11px] font-bold text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground sm:text-xs">Filtrar recursos<ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true"/></Link></div>
  </article>;
}
