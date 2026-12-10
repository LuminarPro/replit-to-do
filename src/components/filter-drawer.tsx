import type { ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function FilterDrawer({ children, activeCount = 0 }: { children: ReactNode; activeCount?: number }) {
  return <Sheet>
    <SheetTrigger asChild><Button variant="outline" className="min-h-11 rounded-full border-foreground/15 bg-paper px-4 text-foreground"><SlidersHorizontal className="mr-2 size-4" aria-hidden="true"/>Filtros{activeCount > 0 && <span className="ml-2 inline-flex size-5 items-center justify-center rounded-full bg-coral-soft text-[10px] font-bold text-coral-dark">{activeCount}</span>}</Button></SheetTrigger>
    <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-[1.5rem] border-foreground/10 bg-background p-5 sm:p-7">
      <SheetHeader className="mb-5 text-left"><SheetTitle className="font-display text-2xl">Filtrar catálogo</SheetTitle><SheetDescription>Combine critérios para organizar os recursos disponíveis na estrutura.</SheetDescription></SheetHeader>
      <div className="mx-auto w-full max-w-3xl pb-4">{children}</div>
    </SheetContent>
  </Sheet>;
}
