export type ProtectedDocumentKind = "resource" | "guide";

export function protectedDocumentUrl(resourceId: string, kind: ProtectedDocumentKind, download = false): string {
  const query = new URLSearchParams({ ref: `pdf/${resourceId}/${kind}` });
  if (download) query.set("download", "1");
  return `/homologacao/arquivo?${query.toString()}`;
}
