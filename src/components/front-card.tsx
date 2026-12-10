import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { FrontIllustration } from "@/components/front-illustration";
import { StatusBadge } from "@/components/status-badge";
import type { Front } from "@/data/toolbox";

export function FrontCard({ front }: { front: Front }) {
  return (
    <article
      className="group flex min-h-[340px] flex-col overflow-hidden rounded-[28px] border border-foreground/10 transition-transform duration-300 hover:-translate-y-1"
      style={{ backgroundColor: front.color }}
    >
      <div className="relative px-5 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold tracking-[0.16em] text-foreground/55">FRENTE {front.number}</span>
          <StatusBadge className="border-foreground/10 bg-paper/45 px-2.5 py-1 text-[9px]">Em preparação</StatusBadge>
        </div>
        <FrontIllustration variant={front.illustration} className="mx-auto mt-3 max-w-[240px] text-foreground/75" />
      </div>
      <div className="mt-auto border-t border-foreground/10 bg-paper/35 p-6">
        <h3 className="max-w-[260px] font-display text-[1.65rem] leading-[1.08] tracking-[-0.03em] text-foreground">{front.name}</h3>
        <Link
          to="/recursos"
          search={{ frente: front.id }}
          className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground"
        >
          Explorar estrutura
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
