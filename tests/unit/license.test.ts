import { describe, expect, it } from "vitest";
import { describeLicense } from "@/music/domain/license";

describe("describeLicense", () => {
  it("names a Creative Commons licence from its deed URL", () => {
    expect(describeLicense("http://creativecommons.org/licenses/by-nc-nd/3.0/")).toBe("CC BY-NC-ND 3.0");
  });

  it("reads https URLs without a trailing slash", () => {
    expect(describeLicense("https://creativecommons.org/licenses/by/4.0")).toBe("CC BY 4.0");
  });

  it("names a licence that carries no version", () => {
    expect(describeLicense("https://creativecommons.org/licenses/by-sa/")).toBe("CC BY-SA");
  });

  it("returns nothing for an unknown or missing URL", () => {
    expect(describeLicense("https://example.com/licence")).toBeUndefined();
    expect(describeLicense(undefined)).toBeUndefined();
    expect(describeLicense("not a url")).toBeUndefined();
  });
});

describe("describeLicense with ported licences", () => {
  it("names a licence ported to a jurisdiction", () => {
    expect(describeLicense("http://creativecommons.org/licenses/by-nc-sa/3.0/es/")).toBe("CC BY-NC-SA 3.0 ES");
  });

  it("accepts the www host", () => {
    expect(describeLicense("https://www.creativecommons.org/licenses/by/2.5/it")).toBe("CC BY 2.5 IT");
  });
});
