import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Home,
  Menu,
  PanelsTopLeft,
  Sparkles,
  X,
} from "lucide-react";

import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";
import { fronts } from "@/data/toolbox";

const navigation = [
  { label: "Início", to: "/", icon: Home },
  { label: "Recursos", to: "/recursos", icon: PanelsTopLeft },
  { label: "Guias profissionais", to: "/guias-profissionais", icon: BookOpen },
  { label: "Bônus", to: "/bonus", icon: Sparkles },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [areasOpen, setAreasOpen] = useState(true);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <aside
        className="sticky top-0 hidden h-screen flex-col border-r border-foreground/10 bg-paper/80 px-4 py-6 xl:px-5 lg:flex"
        aria-label="Navegação da biblioteca"
      >
        <Brand />
        <p className="mb-4 mt-8 px-3 text-[10px] font-extrabold uppercase tracking-[0.17em] text-muted-foreground">
          Biblioteca profissional
        </p>
        <nav className="flex flex-col gap-1" aria-label="Navegação principal">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.to || (item.to !== "/" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                {...(item.to === "/recursos" ? { search: {} } : {})}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
                  active && "bg-background text-foreground shadow-sm",
                )}
              >
                <Icon
                  className={cn("size-[17px]", active && "text-coral-dark")}
                  aria-hidden="true"
                />
                {item.label}
                {active && (
                  <span className="ml-auto size-1.5 rounded-full bg-coral" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 border-t border-foreground/10 pt-5">
          <button
            type="button"
            onClick={() => setAreasOpen((v) => !v)}
            aria-expanded={areasOpen}
            className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted-foreground hover:bg-background"
          >
            Frentes terapêuticas{" "}
            <ChevronDown
              className={cn("size-4 transition-transform", areasOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          {areasOpen && (
            <nav className="mt-1 flex flex-col gap-1" aria-label="Frentes terapêuticas">
              {fronts.map((front) => (
                <Link
                  key={front.id}
                  to="/recursos"
                  search={{ frente: front.id }}
                  className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-[11px] font-medium leading-4 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full border border-foreground/10"
                    style={{ backgroundColor: front.hex }}
                    aria-hidden="true"
                  />
                  {front.name}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <div className="mt-auto rounded-2xl border border-foreground/10 bg-background p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-coral-dark">
            Versão inicial
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Conteúdos em produção e revisão.
          </p>
        </div>
        <form method="post" action="/api/acesso/sair">
          <button type="submit" className="mt-3 flex min-h-10 items-center rounded-xl px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-background hover:text-foreground">
            Encerrar sessão
          </button>
        </form>
      </aside>

      <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/95 backdrop-blur-md lg:hidden">
        <div className="flex h-[var(--header-height)] items-center justify-between gap-3 px-4 sm:px-6">
          <Brand />
          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-foreground/15 bg-paper text-foreground"
            aria-label={open ? "Fechar navegação" : "Abrir navegação"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
        {open && (
          <nav
            id="mobile-navigation"
            aria-label="Navegação principal"
            className="max-h-[calc(100dvh-var(--header-height))] overflow-y-auto border-t border-foreground/10 bg-paper px-4 py-4 sm:px-6"
          >
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">
              Biblioteca profissional
            </p>
            <div className="grid gap-1 sm:grid-cols-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.to || (item.to !== "/" && pathname.startsWith(item.to));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    {...(item.to === "/recursos" ? { search: {} } : {})}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:bg-background",
                      active && "bg-background text-foreground",
                    )}
                  >
                    <Icon className="size-4 text-coral-dark" aria-hidden="true" />
                    {item.label}
                    <ArrowUpRight className="ml-auto size-4" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
            <details className="mt-4 border-t border-foreground/10 pt-3">
              <summary className="cursor-pointer rounded-xl px-3 py-3 text-xs font-bold text-foreground">
                Frentes terapêuticas
              </summary>
              <div className="grid gap-1 sm:grid-cols-2">
                {fronts.map((front) => (
                  <Link
                    key={front.id}
                    to="/recursos"
                    search={{ frente: front.id }}
                    className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-xs text-muted-foreground hover:bg-background"
                  >
                    <span
                      className="size-2.5 rounded-full border border-foreground/10"
                      style={{ backgroundColor: front.hex }}
                      aria-hidden="true"
                    />
                    {front.name}
                  </Link>
                ))}
              </div>
            </details>
            <form method="post" action="/api/acesso/sair">
              <button type="submit" className="mt-3 flex min-h-11 items-center rounded-xl border-t border-foreground/10 px-3 pt-3 text-sm font-semibold text-muted-foreground">
                Encerrar sessão
              </button>
            </form>
          </nav>
        )}
      </header>
    </>
  );
}
