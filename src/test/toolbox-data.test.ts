import { describe, expect, it } from "vitest";

import { bonuses, fronts, moments, officialMetrics, situations } from "@/data/toolbox";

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
    expect(moments.map((moment) => moment.label)).toEqual(["Antes", "Durante", "Depois"]);
  });

  it("mantém exatamente seis atalhos provisórios de situação", () => {
    expect(situations).toHaveLength(6);
    expect(situations.every((situation) => situation.id.startsWith("situacao-"))).toBe(true);
  });

  it("mantém exatamente seis bônus sem nomes comerciais inventados", () => {
    expect(bonuses).toHaveLength(6);
    expect(bonuses.map((bonus) => bonus.label)).toEqual([
      "Bônus 01",
      "Bônus 02",
      "Bônus 03",
      "Bônus 04",
      "Bônus 05",
      "Bônus 06",
    ]);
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
