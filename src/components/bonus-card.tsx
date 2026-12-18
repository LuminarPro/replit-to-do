import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { StatusBadge } from "@/components/status-badge";
import type { Bonus } from "@/data/toolbox";

export function BonusCard({ bonus }: { bonus: Bonus }) {
  const interactive = bonus.id === "B06";
  const destination = interactive ? "/bonus/freio-rapido" : "/bonus";

  return (
    <Link
      to={destination}
      className="group block overflow-hidden rounded-[24px] border border-foreground/10 bg-paper transition-colors hover:border-coral/50"
      aria-label={interactive ? "Abrir o jogo Desafio Freio Rápido" : "Ver a coleção " + bonus.label}
    >
      <div className="flex aspect-[1.75] items-center justify-center overflow-hidden bg-secondary/45">
        <img src={"/interface-art/" + bonus.artwork + "?v=bonus-20261213"} alt={"Capa oficial de " + bonus.label} className="h-full w-full object-cover" width={840} height={480} loading="lazy" />
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-coral-dark">{bonus.id} · Coleção complementar</span>
          <span className="font-display text-2xl text-foreground/25">{bonus.number}</span>
        </div>
        <h3 className="mt-3 font-display text-xl leading-tight tracking-[-0.025em] text-foreground sm:text-2xl">{bonus.label}</h3>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-foreground/10 pt-4">
          {interactive
            ? <StatusBadge className="border-[#DDF0DF] bg-[#DDF0DF] px-2.5 py-1 text-[9px] text-[#365F45]">Interativo · Pronto para sessão</StatusBadge>
            : <StatusBadge className="border-foreground/10 bg-background px-2.5 py-1 text-[9px]">Ainda não disponível</StatusBadge>}
          <span className="flex size-9 items-center justify-center rounded-full border border-foreground/15 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground" aria-hidden="true">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
