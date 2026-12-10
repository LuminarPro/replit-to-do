import { StatusBadge } from "@/components/status-badge";

export function PilotCard() {
  return (
    <article className="relative flex min-h-[340px] flex-col overflow-hidden rounded-[28px] bg-primary p-6 text-primary-foreground">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary-foreground/60">Piloto</span>
        <StatusBadge inverse className="px-2.5 py-1 text-[9px]">Aguardando aprovação</StatusBadge>
      </div>
      <svg viewBox="0 0 240 120" className="my-auto w-full" fill="none" aria-hidden="true">
        <circle cx="120" cy="60" r="48" stroke="currentColor" strokeWidth="2" opacity=".25" />
        <circle cx="120" cy="60" r="34" stroke="currentColor" strokeWidth="2" opacity=".45" />
        <circle cx="120" cy="60" r="20" fill="var(--coral)" />
        <path d="M120 5v20M120 95v20M65 60h20M155 60h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        <circle cx="172" cy="23" r="5" fill="var(--front-impulsivity)" />
      </svg>
      <div>
        <h3 className="font-display text-[1.65rem] leading-tight tracking-[-0.03em]">Piloto</h3>
        <p className="mt-3 text-sm leading-6 text-primary-foreground/65">Formato e condições de participação aguardando aprovação.</p>
      </div>
    </article>
  );
}
