import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { OfficialResourceMetadata } from "@/data/resources";
import { fronts } from "@/data/toolbox";
import { resourceArtworkSrc } from "@/data/resource-art";
import { ResourceModeIcons } from "@/components/resource-mode-icons";

export function ResourceCard({ resource }: { resource: OfficialResourceMetadata }) {
  const front = fronts.find((item) => item.name === resource.front);

  return (
    <article className="group min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-foreground/10 bg-paper shadow-[var(--shadow-card)] transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <Link
        to="/recursos"
        search={{ recurso: resource.id }}
        className="block focus-visible:outline-offset-[-4px]"
        aria-label={"Ver detalhes de " + resource.name}
      >
        <div
          className="relative isolate flex aspect-[1.58] items-center justify-center overflow-hidden px-5 py-4"
          style={{ backgroundColor: front?.hex ?? "var(--background)" }}
        >
          <div className="absolute inset-x-10 inset-y-5 rotate-[-4deg] rounded-[1.1rem] border border-white/80 bg-white/65 shadow-sm" aria-hidden="true" />
          <div className="absolute inset-x-7 inset-y-4 rotate-[2deg] rounded-[1.1rem] border border-white/90 bg-white/75 shadow-md" aria-hidden="true" />
          <div className="relative z-10 aspect-[1.58] w-full overflow-hidden rounded-[1rem] border-[5px] border-white bg-paper shadow-[0_12px_28px_-18px_rgba(32,56,75,.45)]">
            <img
              src={resourceArtworkSrc(resource.id)}
              alt={"Prévia visual reduzida de " + resource.name}
              width={480}
              height={304}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.035]"
            />
          </div>
        </div>
      </Link>

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[.12em] text-muted-foreground">{resource.id}</span>
          <span className="rounded-full border border-foreground/10 bg-background px-2.5 py-1 text-[9px] font-semibold text-muted-foreground">{resource.format}</span>
        </div>
        <Link
          to="/recursos"
          search={{ recurso: resource.id }}
          className="mt-2 block rounded-sm font-display text-xl font-semibold leading-tight tracking-[-.025em] text-foreground hover:text-coral-dark"
        >
          {resource.name}<span className="sr-only"> — ver detalhes</span>
        </Link>
        <div className="mt-3 space-y-2 border-t border-foreground/10 pt-3 text-[11px] leading-4 text-muted-foreground">
          <p className="flex items-start gap-2">
            <span className="mt-1 size-2 shrink-0 rounded-full" style={{ backgroundColor: front?.hex }} aria-hidden="true" />
            <span>{resource.front}</span>
          </p>
          <div className="space-y-1.5">
            <p><strong className="font-semibold text-foreground">Faixa prioritária:</strong> {resource.commercialAge}</p>
            {resource.adaptationBands.length > 0 && <p><strong className="font-semibold text-foreground">Com adaptação:</strong> {resource.adaptationBands.join(", ")} anos</p>}
          </div>
          <ResourceModeIcons resource={resource} />
        </div>
        <Link
          to="/recursos"
          search={{ recurso: resource.id }}
          className="mt-4 inline-flex min-h-9 items-center gap-1.5 border-t border-foreground/10 pt-3 text-xs font-bold text-foreground hover:text-coral-dark"
        >
          Ver material <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
