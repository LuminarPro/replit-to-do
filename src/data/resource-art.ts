export function resourceArtworkSrc(id: string) {
  if (id === "REC-34") return "/interface-art/resources/REC-34.svg?v=rec34-20261210";
  if (id === "REC-22") return "/interface-art/resources/REC-22.svg?v=pagina2-20261210";
  return `/interface-art/resources/${id}.webp?v=miniaturas-20261210-r2`;
}
