import type { OfficialResourceMetadata } from "./resources";

export interface ResourceAgeGroups<T> {
  priority: T[];
  adaptable: T[];
  neutral: T[];
}

export function partitionResourcesByAge<T extends OfficialResourceMetadata>(
  resources: readonly T[],
  age: string,
): ResourceAgeGroups<T> {
  return resources.reduce<ResourceAgeGroups<T>>(
    (groups, resource) => {
      if (resource.ageClassificationStatus === "age_neutral") {
        groups.neutral.push(resource);
      } else if (resource.priorityAgeBands.includes(age)) {
        groups.priority.push(resource);
      } else if (resource.adaptationBands.includes(age)) {
        groups.adaptable.push(resource);
      }
      return groups;
    },
    { priority: [], adaptable: [], neutral: [] },
  );
}
