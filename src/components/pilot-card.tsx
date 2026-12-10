import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { StatusBadge } from "@/components/status-badge";

export function PilotCard() {
  return (
    <article className="flex min-h-[286px] flex-col overflow-hidden rounded-[24px] border border-foreground/10 bg-paper sm:min-h-[320px] sm:rounded-[28px]">
      <div className="flex items-center justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-coral-dark sm:text-xs">REC-01 · Prévia</span>
        <StatusBadge className="border-foreground/10 bg-background px-2 py-1 text-[9px]">Aguardando aprovação</StatusBadge>
      </div>
      <div className="flex min-h-36 flex-1 items-center justify-center px-5 py-3">
        <img src="/interface-art/resources/REC-01.webp" alt="Prévia reduzida do recurso Cartas de situações" className="max-h-40 w-full object-contain" width={640} height={400} loading="lazy" />
      </div>
      <div className="border-t border-foreground/10 bg-background/70 p-4 sm:p-5">
        <h3 className="font-display text-[1.3rem] leading-tight tracking-[-0.03em] text-foreground sm:text-[1.65rem]">Cartas de situações</h3>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">Tolerância à frustração · 4–12 anos · Baralho</p>
        <Link to="/recursos" search={{ frente: "tolerancia" }} className="mt-3 inline-flex min-h-9 items-center gap-2 text-xs font-bold text-foreground underline decoration-foreground/25 underline-offset-4">Ver estrutura do catálogo <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
      </div>
    </article>
  );
}