import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, action, className }: SectionHeadingProps) {
  return (
    <div className={cn("mb-8 flex flex-col gap-5 sm:mb-10 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-coral-dark">{eyebrow}</p>
        <h2 className="font-display text-3xl leading-[1.08] tracking-[-0.035em] text-foreground sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description ? <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
