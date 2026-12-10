import { ArrowUp } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-foreground/10 bg-paper">
      <div className="mx-auto flex w-full max-w-[var(--content-max)] flex-wrap items-center justify-between gap-3 px-[var(--space-page)] py-4">
        <p className="text-xs font-semibold text-muted-foreground">Caixa de Ferramentas Terapêuticas TOD</p>
        <a
          href="#topo"
          className="inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-xs font-bold text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
        >
          Voltar ao topo
          <ArrowUp className="size-4" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
