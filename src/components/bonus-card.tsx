import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { StatusBadge } from "@/components/status-badge";
import type { Bonus } from "@/data/toolbox";

export function BonusCard({ bonus }: { bonus: Bonus }) {
  return (
    <article className="group rounded-[24px] border border-foreground/10 bg-paper p-5 transition-colors hover:border-coral/50 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-coral-soft text-coral-dark">
          <Plus className="size-5" aria-hidden="true" />
        </span>
        <span className="font-display text-3xl text-foreground/20">{bonus.number}</span>
      </div>
      <h3 className="mt-7 font-display text-2xl tracking-[-0.025em] text-foreground">{bonus.label}</h3>
      <p className="mt-2 text-xs text-muted-foreground">Nome e conteúdo aguardando aprovação.</p>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-foreground/10 pt-4">
        <StatusBadge className="border-foreground/10 bg-background px-2.5 py-1 text-[9px]">Em preparação</StatusBadge>
        <Link to="/bonus" className="flex size-9 items-center justify-center rounded-full border border-foreground/15 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground" aria-label={`Ver estrutura de ${bonus.label}`}>
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
