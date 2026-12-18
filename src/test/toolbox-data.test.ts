import { describe, expect, it } from "vitest";

import { bonuses, fronts, moments, officialMetrics, situations } from "@/data/toolbox";
import { officialResources } from "@/data/resources";

describe("Estrutura oficial TOD", () => {
  it("mantém os quatro indicadores oficiais", () => {
    expect(officialMetrics.map((metric) => metric.value)).toEqual([40, 40, 5, 6]);
    expect(officialMetrics.map((metric) => metric.label)).toEqual([
      "recursos",
      "guias profissionais",
      "frentes",
      "bônus",
    ]);
  });

  it("mantém os três momentos de navegação", () => {
    expect(moments.map((moment) => moment.label)).toEqual(["Antes da sessão", "Durante a sessão", "Depois da sessão"]);
  });

  it("mantém exatamente seis atalhos provisórios de situação", () => {
    expect(situations).toHaveLength(6);
    expect(situations.map((situation) => situation.id)).toEqual(["recusa", "frustracao", "esperar-a-vez", "irritabilidade", "engajamento", "alternativa"]);
  });

  it("mantém exatamente seis bônus sem nomes comerciais inventados", () => {
    expect(bonuses).toHaveLength(6);
    expect(bonuses.map((bonus) => bonus.label)).toEqual([
      "Kit Plano B",
      "Kit Planejamento de Sessões TOD",
      "Mapa das Pequenas Conquistas",
      "Kit Devolutivas TOD",
      "Kit Da Sessão para Casa",
      "Desafio Freio Rápido",
    ]);
  });

  it.each([
    {
      mode: "impresso",
      ids: ["REC-02", "REC-03", "REC-04", "REC-08", "REC-16", "REC-18", "REC-22", "REC-23", "REC-26", "REC-28", "REC-31", "REC-36"],
    },
    {
      mode: "apoio_visual_tela",
      ids: ["REC-05", "REC-12", "REC-14", "REC-19", "REC-20", "REC-24", "REC-29", "REC-30", "REC-37", "REC-39", "REC-40"],
    },
    {
      mode: "digital_interativo",
      ids: ["REC-01", "REC-06", "REC-09", "REC-10", "REC-13", "REC-15", "REC-17", "REC-21", "REC-25", "REC-27", "REC-33", "REC-34", "REC-35", "REC-38"],
    },
    {
      mode: "preenchimento_digital",
      ids: ["REC-07", "REC-11", "REC-32"],
    },
  ] as const)("mantém a categoria oficial $mode", ({ mode, ids }) => {
    const matches = officialResources.filter((resource) => mode === "impresso"
      ? resource.useModes.length === 1 && resource.useModes.includes(mode)
      : resource.useModes.includes(mode));
    expect(matches.map((resource) => resource.id)).toEqual(ids);
  });

  it("não classifica nenhum recurso como híbrido", () => {
    expect(officialResources.filter((resource) => resource.useModes.includes("hibrido_impresso_e_tela"))).toEqual([]);
  });

  it.each([
    ["Tolerância à frustração", "#D6EBF6"],
    ["Raiva e regulação emocional", "#FADDDC"],
    ["Oposição e flexibilidade", "#DDF0DF"],
    ["Impulsividade e autorregulação", "#FCEBC0"],
    ["Engajamento e vínculo", "#E9DCF5"],
  ])("preserva a frente %s e sua cor oficial %s", (name, hex) => {
    expect(fronts.find((front) => front.name === name)?.hex).toBe(hex);
  });
});
