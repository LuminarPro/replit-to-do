import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchInput({ value, onChange, label = "Buscar no catálogo", className }: { value: string; onChange: (value: string) => void; label?: string; className?: string }) {
 return <label className={cn("flex min-h-11 items-center gap-2.5 rounded-full border border-foreground/15 bg-paper px-4 text-muted-foreground focus-within:border-coral focus-within:ring-2 focus-within:ring-coral/20",className)}><Search className="size-4 shrink-0" aria-hidden="true" /><span className="sr-only">{label}</span><input type="search" value={value} onChange={(event)=>onChange(event.target.value)} placeholder={label} className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/75" />{value && <button type="button" onClick={()=>onChange("")} className="inline-flex size-8 items-center justify-center rounded-full hover:bg-background" aria-label="Limpar busca"><X className="size-4" aria-hidden="true" /></button>}</label>;
}

export function FilterChip({ label, onRemove }: { label: string; onRemove?: () => void }) {
 return <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-foreground/15 bg-paper px-3 text-xs font-semibold text-foreground">{label}{onRemove && <button type="button" onClick={onRemove} className="inline-flex size-5 items-center justify-center rounded-full hover:bg-background" aria-label={"Remover filtro " + label}><X className="size-3.5" aria-hidden="true" /></button>}</span>;
}
