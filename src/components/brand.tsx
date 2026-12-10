import { Link } from "@tanstack/react-router";

export function Brand() {
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label="Caixa de Ferramentas Terapêuticas TOD — página inicial">
      <img src="/interface-art/brand-toolbox.webp" alt="" className="size-12 shrink-0 object-contain transition-transform duration-300 group-hover:-rotate-3" width={64} height={64} />
      <span className="leading-tight">
        <span className="block text-sm font-bold tracking-tight text-foreground">Caixa de Ferramentas</span>
        <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Terapêuticas TOD</span>
      </span>
    </Link>
  );
}