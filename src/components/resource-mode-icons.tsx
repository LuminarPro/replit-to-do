import { Monitor, Plus, Printer } from "lucide-react";
import type { OfficialResourceMetadata } from "@/data/resources";

export function ResourceModeIcons({ resource }: { resource: OfficialResourceMetadata }) {
  const forPrint = resource.baseMode === "PDFViewer";
  const interactiveOnScreen = resource.componentStatus.toLocaleLowerCase("pt-BR").includes("implementado no navegador");

  if (!forPrint && !interactiveOnScreen) return null;

  const labels = [
    forPrint ? "para imprimir" : null,
    interactiveOnScreen ? "interativo na tela" : null,
  ].filter(Boolean);

  return (
    <div
      role="img"
      aria-label={`Formas de uso: ${labels.join(" e ")}`}
      title={`Formas de uso: ${labels.join(" + ")}`}
      className="inline-flex min-h-7 flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted-foreground"
    >
      {forPrint && (
        <span className="inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-white/75 px-2 py-1">
          <Printer className="size-3.5 text-coral-dark" aria-hidden="true" />
          <span>Imprimir</span>
        </span>
      )}
      {forPrint && interactiveOnScreen && (
        <Plus className="size-3 text-coral-dark" aria-hidden="true" />
      )}
      {interactiveOnScreen && (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#B8D9D7] bg-[#EAF5F3] px-2 py-1 text-[#285D5A]">
          <Monitor className="size-3.5" aria-hidden="true" />
          <span>Na tela</span>
        </span>
      )}
    </div>
  );
}
