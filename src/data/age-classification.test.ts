import { describe, expect, it } from "vitest";
import { partitionResourcesByAge } from "./age-classification";
import { officialResources } from "./resources";

describe("partitionResourcesByAge", () => {
  it("separa REC-34 por prioridade e uso com adaptação", () => {
    const rec34 = officialResources.find((resource) => resource.id === "REC-34");
    expect(rec34).toBeDefined();
    if (!rec34) return;

    const forYoungerChildren = partitionResourcesByAge([rec34], "4–6");
    expect(forYoungerChildren.priority.map((resource) => resource.id)).toEqual(["REC-34"]);
    expect(forYoungerChildren.adaptable).toHaveLength(0);

    const forOlderChildren = partitionResourcesByAge([rec34], "7–9");
    expect(forOlderChildren.priority).toHaveLength(0);
    expect(forOlderChildren.adaptable.map((resource) => resource.id)).toEqual(["REC-34"]);

    const forPreteens = partitionResourcesByAge([rec34], "10–12");
    expect(forPreteens.priority).toHaveLength(0);
    expect(forPreteens.adaptable.map((resource) => resource.id)).toEqual(["REC-34"]);
  });

  it("mantém recurso etariamente neutro em seção própria", () => {
    const neutral = officialResources.find((resource) => resource.ageClassificationStatus === "age_neutral");
    expect(neutral).toBeDefined();
    if (!neutral) return;

    const groups = partitionResourcesByAge([neutral], "4–6");
    expect(groups.priority).toHaveLength(0);
    expect(groups.adaptable).toHaveLength(0);
    expect(groups.neutral.map((resource) => resource.id)).toEqual([neutral.id]);
  });
});
