import { Link } from "@tanstack/react-router";

export function Brand() {
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label="TOD — página inicial">
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-primary text-lg font-extrabold tracking-[-0.08em] text-primary-foreground shadow-sm transition-transform duration-300 group-hover:-rotate-3">
        <span aria-hidden="true" className="absolute -right-2 -top-2 size-5 rounded-full bg-coral/80" />
        <span className="relative">TOD</span>
      </span>
      <span className="hidden leading-none min-[420px]:block">
        <span className="block text-sm font-bold tracking-tight text-foreground">Caixa de Ferramentas</span>
        <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Terapêuticas
        </span>
      </span>
    </Link>
  );
}
