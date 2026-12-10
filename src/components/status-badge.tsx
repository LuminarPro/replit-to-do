import { Clock3 } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  children: string;
  inverse?: boolean;
  className?: string;
}

export function StatusBadge({ children, inverse = false, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.09em]",
        inverse
          ? "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground"
          : "border-coral/25 bg-coral-soft text-foreground",
        className,
      )}
    >
      <Clock3 className="size-3.5" aria-hidden="true" />
      {children}
    </span>
  );
}
