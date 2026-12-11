import { Monitor, Plus, Printer } from "lucide-react";
import { Fragment } from "react";
import type { OfficialResourceMetadata } from "@/data/resources";

const labels: Record<string, string> = {
  impresso: "Impresso", apoio_visual_tela: "Apoio visual", digital_interativo: "Interativo", preenchimento_digital: "Preenchível",
};

export function ResourceModeIcons({ resource }: { resource: OfficialResourceMetadata }) {
  const modes = resource.useModes.filter((mode) => mode !== "hibrido_impresso_ou_digital");
  if (!modes.length) return null;
  return <div role="img" aria-label={`Modos adequados: ${modes.map((mode) => labels[mode]).join(", ")}`} title={`Modos adequados: ${modes.map((mode) => labels[mode]).join(" + ")}`} className="inline-flex min-h-7 flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
    {modes.map((mode,index) => { const Icon=mode==="impresso"?Printer:Monitor; return <Fragment key={mode}>{index>0&&<Plus className="size-3 text-coral-dark" aria-hidden="true"/>}<span className="inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-white/75 px-2 py-1"><Icon className={`size-3.5 ${mode==="impresso"?"text-coral-dark":"text-[#285D5A]"}`} aria-hidden="true"/><span>{labels[mode]??mode}</span></span></Fragment>;})}
  </div>;
}
