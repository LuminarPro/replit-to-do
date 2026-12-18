export type ProtectedDocumentKind = "resource" | "guide";

export function protectedDocumentUrl(resourceId: string, kind: ProtectedDocumentKind, download = false): string {
  const query = new URLSearchParams({ ref: `pdf/${resourceId}/${kind}` });
  if (download) query.set("download", "1");
  return `/api/documentos?${query.toString()}`;
}

export function protectedBonusDocumentUrl(assetRef: string, download = false): string | null {
  if (!/^bonus\/B0[1-5]\/(?:pdf|printable|fillable)\/[A-Za-z0-9-]+$/.test(assetRef)) return null;
  const query = new URLSearchParams({ ref: assetRef });
  if (download) query.set("download", "1");
  return `/api/documentos?${query.toString()}`;
}
