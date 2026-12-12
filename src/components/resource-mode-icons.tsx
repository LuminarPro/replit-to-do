import { Monitor, Plus, Printer } from "lucide-react";
import type { OfficialResourceMetadata } from "@/data/resources";

const labels: Record<string, string> = {
  impresso: "Impresso",
  apoio_visual_tela: "Apoio visual na tela",
  digital_interativo: "Digital interativo",
  preenchimento_digital: "Preencher na tela",
};

export function ResourceModeIcons({ resource }: { resource: OfficialResourceMetadata }) {
  const alternatives = resource.useModes.filter((mode) => mode !== "hibrido_impresso_e_tela");
  const hasCombinedMode = resource.useModes.includes("hibrido_impresso_e_tela");
  const names = alternatives.map((mode) => labels[mode] ?? mode);
  if (hasCombinedMode) names.push("Impresso + tela juntos");
  if (!names.length) return null;

  const description = alternatives.length > 1
    ? `Alternativas de uso: ${names.slice(0, alternatives.length).join(" ou ")}${hasCombinedMode ? "; também oferece uso híbrido, com papel e tela juntos" : ""}.`
    : names.join("");

  return (
    <div
      role="group"
      aria-label={description}
      title={description}
      className="inline-flex min-h-7 flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted-foreground"
    >
      {alternatives.map((mode, index) => {
        const Icon = mode === "impresso" ? Printer : Monitor;
        return (
          <span key={mode} className="contents">
            {index > 0 && <span className="px-0.5 text-[10px] font-bold text-muted-foreground/80" aria-hidden="true">ou</span>}
            <span className="inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-white/75 px-2 py-1">
              <Icon className={`size-3.5 ${mode === "impresso" ? "text-coral-dark" : "text-[#285D5A]"}`} aria-hidden="true" />
              <span>{labels[mode] ?? mode}</span>
            </span>
          </span>
        );
      })}
      {hasCombinedMode && (
        <span className="inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-white/75 px-2 py-1" aria-label="Uso híbrido: papel e tela ao mesmo tempo">
          <Printer className="size-3.5 text-coral-dark" aria-hidden="true" />
          <Plus className="size-3 text-coral-dark" aria-hidden="true" />
          <Monitor className="size-3.5 text-[#285D5A]" aria-hidden="true" />
          <span>Papel + tela juntos</span>
        </span>
      )}
    </div>
  );
}
