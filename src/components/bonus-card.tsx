import { Check, Download, FileText, PlayCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { StatusBadge } from "@/components/status-badge";
import bonusAssets from "@/data/bonus-assets.json";
import type { Bonus } from "@/data/toolbox";
import { protectedBonusDocumentUrl } from "@/lib/protected-documents";

export function BonusCard({ bonus }: { bonus: Bonus }) {
  const interactive = bonus.id === "B06";
  const files = bonusAssets.filter((file) => file.bonusId === bonus.id);

  return (
    <article className="group overflow-hidden rounded-[24px] border border-foreground/10 bg-paper transition-colors hover:border-coral/50">
      <div className="flex aspect-[1.75] items-center justify-center overflow-hidden bg-secondary/45">
        <img src={"/interface-art/" + bonus.artwork + "?v=bonus-20261213"} alt={"Capa oficial de " + bonus.label} className="h-full w-full object-cover" width={840} height={480} loading="lazy" />
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-coral-dark">{bonus.id} · Coleção complementar</span>
          <span className="font-display text-2xl text-foreground/25">{bonus.number}</span>
        </div>
        <h3 className="mt-3 font-display text-xl leading-tight tracking-[-0.025em] text-foreground sm:text-2xl">{bonus.label}</h3>
        <div className="mt-5 flex items-center gap-3 border-t border-foreground/10 pt-4">
          {interactive
            ? <StatusBadge className="border-[#DDF0DF] bg-[#DDF0DF] px-2.5 py-1 text-[9px] text-[#365F45]">Interativo · Pronto para sessão</StatusBadge>
            : <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDF0DF] bg-[#DDF0DF] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.09em] text-[#365F45]"><Check className="size-3.5" aria-hidden="true" />Disponível · {files.length} arquivos</span>}
        </div>
        {interactive ? (
          <Link to="/bonus/freio-rapido" className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <PlayCircle className="size-4" aria-hidden="true" /> Abrir jogo
          </Link>
        ) : (
          <details className="mt-4 border-t border-foreground/10 pt-3">
            <summary className="cursor-pointer text-sm font-bold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Ver arquivos ({files.length})</summary>
            <ul className="mt-3 space-y-2" aria-label={`Arquivos de ${bonus.label}`}>
              {files.map((file) => {
                const viewUrl = protectedBonusDocumentUrl(file.assetRef);
                const downloadUrl = protectedBonusDocumentUrl(file.assetRef, true);
                if (!viewUrl || !downloadUrl) return null;
                const typeLabel = file.category === "fillable" ? "Preenchível" : file.category === "printable" ? "Para imprimir" : "PDF";
                return (
                  <li key={file.assetRef} className="flex items-center justify-between gap-3 rounded-xl bg-background/80 px-3 py-2">
                    <span className="flex min-w-0 items-start gap-2 text-sm text-foreground">
                      <FileText className="mt-0.5 size-4 shrink-0 text-coral-dark" aria-hidden="true" />
                      <span className="min-w-0"><span className="block truncate font-semibold">{file.label}</span><span className="block text-xs text-muted-foreground">{typeLabel}</span></span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <a className="text-xs font-bold text-foreground underline-offset-4 hover:underline" href={viewUrl} target="_blank" rel="noreferrer">Abrir</a>
                      <a className="flex size-8 items-center justify-center rounded-full border border-foreground/15 text-foreground hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={downloadUrl} aria-label={`Baixar ${file.label}`}><Download className="size-4" aria-hidden="true" /></a>
                    </span>
                  </li>
                );
              })}
            </ul>
          </details>
        )}
      </div>
    </article>
  );
}
