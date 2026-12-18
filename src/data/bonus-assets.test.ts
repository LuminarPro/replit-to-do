import { describe, expect, it } from "vitest";
import bonusAssets from "./bonus-assets.json";
import { protectedBonusDocumentUrl } from "../lib/protected-documents";

describe("protected bonus files", () => {
  it("indexes the five PDF collections with the expected file counts", () => {
    const counts = Object.fromEntries(
      ["B01", "B02", "B03", "B04", "B05"].map((id) => [
        id,
        bonusAssets.filter((file) => file.bonusId === id).length,
      ]),
    );

    expect(counts).toEqual({ B01: 1, B02: 12, B03: 12, B04: 6, B05: 9 });
    expect(bonusAssets).toHaveLength(40);
  });

  it("routes viewing and downloading through the authenticated document endpoint", () => {
    const ref = "bonus/B05/printable/b05-m02-imprimivel";
    expect(protectedBonusDocumentUrl(ref)).toBe(
      "/api/documentos?ref=bonus%2FB05%2Fprintable%2Fb05-m02-imprimivel",
    );
    expect(protectedBonusDocumentUrl(ref, true)).toBe(
      "/api/documentos?ref=bonus%2FB05%2Fprintable%2Fb05-m02-imprimivel&download=1",
    );
    expect(protectedBonusDocumentUrl("bonus/B06/video/pilot.mp4")).toBeNull();
    expect(protectedBonusDocumentUrl("pdf/REC-12/resource")).toBeNull();
  });
});
