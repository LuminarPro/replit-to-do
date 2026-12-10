import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Início", to: "/" },
  { label: "Recursos", to: "/recursos" },
  { label: "Guias profissionais", to: "/guias-profissionais" },
  { label: "Bônus", to: "/bonus" },
  { label: "Demonstrações", to: "/demonstracoes" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] w-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "rounded-full px-3.5 py-2 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-paper hover:text-foreground",
                pathname === item.to && "bg-paper text-foreground shadow-sm",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:block">
          <Link
            to="/recursos"
            search={{}}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            Ver estrutura
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-full border border-foreground/15 bg-paper text-foreground lg:hidden"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open ? (
        <nav
          id="mobile-navigation"
          aria-label="Navegação principal para celular"
          className="border-t border-foreground/10 bg-background px-5 py-4 lg:hidden"
        >
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-semibold text-muted-foreground",
                  pathname === item.to && "bg-paper text-foreground",
                )}
              >
                {item.label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
