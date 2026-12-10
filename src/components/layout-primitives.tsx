import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-[var(--content-max)] px-[var(--space-page)]", className)} {...props} />;
}

export function ContentSection({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn("section-space", className)} {...props} />;
}

export function ResponsiveGrid({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4", className)} {...props} />;
}

export function SidebarLayout({ sidebar, children, className }: { sidebar: ReactNode; children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-6 lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)]", className)}><aside className="min-w-0">{sidebar}</aside><div className="min-w-0">{children}</div></div>;
}

export function DetailLayout({ gallery, children, className }: { gallery: ReactNode; children: ReactNode; className?: string }) {
  return <div className={cn("grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)] xl:gap-10", className)}><div className="min-w-0">{gallery}</div><aside className="min-w-0">{children}</aside></div>;
}

export function WorkspaceLayout({ toolbar, children, className }: { toolbar: ReactNode; children: ReactNode; className?: string }) {
  return <div className={cn("flex min-h-[min(70vh,760px)] flex-col overflow-hidden rounded-[var(--radius-card)] border border-foreground/10 bg-paper shadow-[var(--shadow-card)]", className)}>{toolbar}<div className="min-h-0 flex-1">{children}</div></div>;
}

export function SectionHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-2xl">{eyebrow && <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.17em] text-coral-dark">{eyebrow}</p>}<h2 className="font-display text-2xl leading-tight tracking-[-.03em] text-foreground sm:text-3xl">{title}</h2>{description && <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>}</div>{action}</div>;
}

export function EmptyState({ title, description, icon, action }: { title: string; description: string; icon?: ReactNode; action?: ReactNode }) {
  return <div className="rounded-[var(--radius-card)] border border-dashed border-foreground/20 bg-paper/70 px-5 py-10 text-center sm:px-10"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-coral-soft text-coral-dark">{icon}</div><h2 className="mt-4 text-base font-bold text-foreground">{title}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function LoadingState({ label = "Carregando conteúdo" }: { label?: string }) {
  return <div className="flex min-h-36 items-center justify-center gap-3 rounded-2xl border border-foreground/10 bg-paper text-sm text-muted-foreground" role="status"><span className="size-4 animate-pulse rounded-full bg-coral/70" aria-hidden="true" />{label}</div>;
}

export function ErrorState({ title = "Não foi possível carregar esta área", description = "Tente novamente em instantes." }: { title?: string; description?: string }) {
  return <div className="rounded-2xl border border-destructive/25 bg-paper p-5" role="alert"><h2 className="font-bold text-foreground">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>;
}
