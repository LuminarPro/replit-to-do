import type { ReactNode } from "react";

import { StatusBadge } from "@/components/status-badge";

interface PageIntroProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageIntro({ eyebrow, title, description, children }: PageIntroProps) {
  return (
    <section className="border-b border-foreground/10 bg-paper">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-end lg:px-12">
        <div className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-coral-dark">{eyebrow}</p>
          <h1 className="font-display text-4xl leading-[1.04] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
        </div>
        <div className="flex flex-col items-start gap-4 lg:items-end">
          <StatusBadge>Em preparação</StatusBadge>
          {children}
        </div>
      </div>
    </section>
  );
}
