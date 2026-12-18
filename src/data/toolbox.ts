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
  note: string;
  resourceIds: string[];
}

export interface Front {
  id: FrontId;
  number: string;
  name: string;
  hex: string;
  color: string;
  illustration: "arch" | "waves" | "blocks" | "path" | "connection";
  artwork: string;
}

export interface Bonus {
  id: string;
  number: string;
  label: string;
  artwork: string;
}

export const officialMetrics = [
  { value: 40, label: "recursos", detail: "PDFs na biblioteca" },
  { value: 40, label: "guias profissionais", detail: "Orientações ligadas aos recursos" },
  { value: 5, label: "frentes", detail: "Filtros do catálogo" },
  { value: 6, label: "bônus cadastrados", detail: "1 disponível nesta plataforma" },
] as const;

export const moments: Moment[] = [
  { id: "antes", label: "Antes da sessão", description: "Explore a organização do catálogo para este momento." },
  { id: "durante", label: "Durante a sessão", description: "Explore a organização do catálogo para este momento." },
  { id: "depois", label: "Depois da sessão", description: "Explore a organização do catálogo para este momento." },
];

// Atalhos de navegação curados a partir dos metadados oficiais do catálogo.
// As relações servem para explorar o acervo, sem recomendar condutas clínicas.
export const situations: Situation[] = [
  { id: "recusa", label: "Recusa de atividades", note: "Recorte para explorar materiais com opções de pausa, observação ou mudança de atividade.", resourceIds: ["REC-02", "REC-06", "REC-17", "REC-25", "REC-34", "REC-38"] },
  { id: "frustracao", label: "Frustração", note: "Recorte de materiais sobre contratempos, tentativas, narrativas e comunicação visual.", resourceIds: ["REC-01", "REC-02", "REC-03", "REC-07", "REC-10", "REC-17", "REC-20"] },
  { id: "esperar-a-vez", label: "Dificuldade de esperar a vez", note: "Recorte de materiais que incluem turnos flexíveis, comunicação e possibilidade de passar.", resourceIds: ["REC-15", "REC-26", "REC-30", "REC-36", "REC-38"] },
  { id: "irritabilidade", label: "Irritabilidade", note: "Recorte de materiais visuais ligados à expressão e à comunicação, para avaliação profissional.", resourceIds: ["REC-06", "REC-09", "REC-10", "REC-11", "REC-15", "REC-25", "REC-27"] },
  { id: "engajamento", label: "Engajamento e vínculo", note: "Recorte de materiais com convites à conversa, preferências e criação compartilhada.", resourceIds: ["REC-01", "REC-09", "REC-33", "REC-35", "REC-36", "REC-37", "REC-39"] },
  { id: "alternativa", label: "Necessidade de uma alternativa de atividade", note: "Recorte de materiais para apresentar opções possíveis ou mudar a atividade.", resourceIds: ["REC-02", "REC-03", "REC-17", "REC-18", "REC-23", "REC-34"] },
];

export const fronts: Front[] = [
  {
    id: "tolerancia",
    number: "01",
    name: "Tolerância à frustração",
    hex: "#D6EBF6",
    color: "#D6EBF6",
    artwork: "frustration.webp",
    illustration: "arch",
  },
  {
    id: "raiva",
    number: "02",
    name: "Raiva e regulação emocional",
    hex: "#FADDDC",
    color: "#FADDDC",
    artwork: "emotion-regulation.webp",
    illustration: "waves",
  },
  {
    id: "oposicao",
    number: "03",
    name: "Oposição e flexibilidade",
    hex: "#DDF0DF",
    color: "#DDF0DF",
    artwork: "flexibility.webp",
    illustration: "blocks",
  },
  {
    id: "impulsividade",
    number: "04",
    name: "Impulsividade e autorregulação",
    hex: "#FCEBC0",
    color: "#FCEBC0",
    artwork: "self-regulation.webp",
    illustration: "path",
  },
  {
    id: "engajamento",
    number: "05",
    name: "Engajamento e vínculo",
    hex: "#E9DCF5",
    color: "#E9DCF5",
    artwork: "engagement.webp",
    illustration: "connection",
  },
];

export const bonuses: Bonus[] = [
  { id: "B01", number: "01", label: "Kit Plano B", artwork: "bonus-b01.webp" },
  { id: "B02", number: "02", label: "Kit Planejamento de Sessões TOD", artwork: "bonus-b02.webp" },
  { id: "B03", number: "03", label: "Mapa das Pequenas Conquistas", artwork: "bonus-b03.webp" },
  { id: "B04", number: "04", label: "Kit Devolutivas TOD", artwork: "bonus-b04.webp" },
  { id: "B05", number: "05", label: "Kit Da Sessão para Casa", artwork: "bonus-b05.webp" },
  { id: "B06", number: "06", label: "Desafio Freio Rápido", artwork: "bonus-b06.webp" },
];

export const editorialStatus = {
  preparation: "Disponível na biblioteca",
  approval: "Ainda não disponível nesta plataforma",
} as const;
