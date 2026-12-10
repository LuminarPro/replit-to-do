import { ArrowUp } from "lucide-react";

import { Brand } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-primary-foreground/15 bg-primary text-primary-foreground">
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_auto] md:items-end lg:px-12 lg:py-16">
        <div>
          <div className="inline-flex rounded-2xl bg-background p-2">
            <Brand />
          </div>
          <p className="mt-6 max-w-md text-sm leading-6 text-primary-foreground/70">
            Fundação inicial da Caixa de Ferramentas Terapêuticas TOD. Conteúdos em produção e revisão, sem liberação comercial.
          </p>
        </div>
        <div className="flex flex-col gap-5 md:items-end">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground/60">
            Apresentação institucional provisória
          </p>
          <a
            href="#topo"
            className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 px-4 py-2 text-xs font-bold transition-colors hover:bg-primary-foreground/10"
          >
            Voltar ao topo
            <ArrowUp className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
