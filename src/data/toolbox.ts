export type MomentId = "antes" | "durante" | "depois";
export type FrontId = "tolerancia" | "raiva" | "oposicao" | "impulsividade" | "engajamento";

export interface Moment {
  id: MomentId;
  label: string;
  description: string;
}

export interface Situation {
  id: string;
  label: string;
}

export interface Front {
  id: FrontId;
  number: string;
  name: string;
  hex: string;
  color: string;
  illustration: "arch" | "waves" | "blocks" | "path" | "connection";
}

export interface Bonus {
  id: string;
  number: string;
  label: string;
}

export const officialMetrics = [
  { value: 40, label: "recursos", detail: "Catálogo em produção" },
  { value: 40, label: "guias profissionais", detail: "Conteúdo em revisão" },
  { value: 5, label: "frentes", detail: "Estrutura oficial" },
  { value: 6, label: "bônus", detail: "Aguardando aprovação" },
] as const;

export const moments: Moment[] = [
  { id: "antes", label: "Antes", description: "Recorte de organização do catálogo." },
  { id: "durante", label: "Durante", description: "Recorte de organização do catálogo." },
  { id: "depois", label: "Depois", description: "Recorte de organização do catálogo." },
];

// Rótulos neutros e provisórios até o fornecimento da nomenclatura oficial.
export const situations: Situation[] = Array.from({ length: 6 }, (_, index) => ({
  id: `situacao-${String(index + 1).padStart(2, "0")}`,
  label: `Situação ${String(index + 1).padStart(2, "0")}`,
}));

export const fronts: Front[] = [
  {
    id: "tolerancia",
    number: "01",
    name: "Tolerância à frustração",
    hex: "#D6EBF6",
    color: "var(--front-tolerance)",
    illustration: "arch",
  },
  {
    id: "raiva",
    number: "02",
    name: "Raiva e regulação emocional",
    hex: "#FADDDC",
    color: "var(--front-rage)",
    illustration: "waves",
  },
  {
    id: "oposicao",
    number: "03",
    name: "Oposição e flexibilidade",
    hex: "#DDF0DF",
    color: "var(--front-opposition)",
    illustration: "blocks",
  },
  {
    id: "impulsividade",
    number: "04",
    name: "Impulsividade e autorregulação",
    hex: "#FCEBC0",
    color: "var(--front-impulsivity)",
    illustration: "path",
  },
  {
    id: "engajamento",
    number: "05",
    name: "Engajamento e vínculo",
    hex: "#E9DCF5",
    color: "var(--front-engagement)",
    illustration: "connection",
  },
];

export const bonuses: Bonus[] = Array.from({ length: 6 }, (_, index) => ({
  id: `bonus-${String(index + 1).padStart(2, "0")}`,
  number: String(index + 1).padStart(2, "0"),
  label: `Bônus ${String(index + 1).padStart(2, "0")}`,
}));

export const editorialStatus = {
  preparation: "Em preparação",
  approval: "Aguardando aprovação",
} as const;
