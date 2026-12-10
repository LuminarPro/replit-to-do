import { Eye, PlayCircle } from "lucide-react";
import { EmptyState } from "@/components/layout-primitives";

export function DemonstrationCard({ title, description, kind }: { title: string; description: string; kind: "ilustrada" | "vídeo" }) {
  const available = kind === "ilustrada";
  return <article className="overflow-hidden rounded-[var(--radius-card)] border border-foreground/10 bg-paper">
    <div className="flex aspect-[16/9] items-center justify-center bg-secondary/45">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-paper text-coral-dark">{available ? <Eye className="size-6" aria-hidden="true" /> : <PlayCircle className="size-6" aria-hidden="true" />}</span>
    </div>
    <div className="p-5"><p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-muted-foreground">{kind === "ilustrada" ? "Demonstração ilustrada" : "Demonstração em vídeo"}</p><h3 className="mt-2 font-display text-xl text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p><p className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground"><span className="size-2 rounded-full bg-coral-soft" aria-hidden="true" />{available ? "Aguardando aprovação" : "Vídeos disponíveis: nenhum confirmado"}</p></div>
  </article>;
}

export function DemonstrationsEmptyCard() {
 return <EmptyState title="Demonstrações em preparação" description="Não há demonstrações ilustradas ou vídeos liberados nesta versão." icon={<PlayCircle className="size-6" aria-hidden="true" />} />;
}
