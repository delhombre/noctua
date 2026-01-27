import { describe, expect, it } from "vitest";
import { resolveCatalogKind } from "@/music/infra/catalogs/catalog-factory";

describe("resolveCatalogKind", () => {
  it("returns local when client id is empty", () => {
    expect(resolveCatalogKind("")).toBe("local");
  });

  it("returns jamendo when client id is provided", () => {
    expect(resolveCatalogKind("client-123")).toBe("jamendo");
  });
});
