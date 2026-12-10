const revisedPreviewIds = new Set([
  "REC-02",
  "REC-03",
  "REC-04",
  "REC-07",
  "REC-10",
  "REC-11",
  "REC-12",
  "REC-15",
  "REC-26",
]);

export function resourceArtworkSrc(id: string) {
  const suffix = revisedPreviewIds.has(id) ? "-preview.jpg" : ".webp";
  return "/interface-art/resources/" + id + suffix;
}
