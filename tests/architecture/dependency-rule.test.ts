import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { LAYERS, layerOf, serverLeaksOf, violationsOf } from "./layer-violations";

const SRC = join(import.meta.dirname, "..", "..", "src");
const SOURCE_FILE = /\.tsx?$/;
const DOLLAR = "$";
const TEMPLATED_IMPORT = `const b = await import(\`@/infrastructure/${DOLLAR}{name}\`);`;

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return listSourceFiles(path);
    }
    return SOURCE_FILE.test(name) ? [path] : [];
  });
}

const sources = listSourceFiles(SRC).map((path) => ({
  file: relative(SRC, path).split(sep).join("/"),
  source: readFileSync(path, "utf8"),
}));

describe("dependency rule, on the source tree", () => {
  it("scans files in every layer", () => {
    for (const layer of LAYERS) {
      expect(sources.some(({ file }) => layerOf(file) === layer)).toBe(true);
    }
  });

  it("lets no layer import a layer outside of it", () => {
    expect(sources.flatMap(({ file, source }) => violationsOf(file, source))).toEqual([]);
  });

  it("keeps server-only modules out of the presentation layer", () => {
    expect(sources.flatMap(({ file, source }) => serverLeaksOf(file, source))).toEqual([]);
  });
});

describe("dependency rule, on what it must catch", () => {
  it("catches the domain importing the application by alias", () => {
    expect(violationsOf("domain/a.ts", 'import { b } from "@/application/b";')).toHaveLength(1);
  });

  it("catches a relative import that escapes its layer", () => {
    expect(violationsOf("application/a.ts", 'import { b } from "../infrastructure/b";')).toHaveLength(1);
    expect(violationsOf("presentation/x/a.tsx", 'import { b } from "../../infrastructure/b";')).toHaveLength(1);
  });

  it("catches a type-only import and a re-export", () => {
    expect(violationsOf("domain/a.ts", 'import type { B } from "@/infrastructure/b";')).toHaveLength(1);
    expect(violationsOf("domain/a.ts", 'export { b } from "@/infrastructure/b";')).toHaveLength(1);
  });

  it("catches a side-effect import and a dynamic import, plain or templated", () => {
    expect(violationsOf("presentation/a.ts", 'import "@/infrastructure/b";')).toHaveLength(1);
    expect(violationsOf("presentation/a.ts", 'const b = await import("@/infrastructure/b");')).toHaveLength(1);
    expect(violationsOf("presentation/a.ts", TEMPLATED_IMPORT)).toHaveLength(1);
  });

  it("catches a glob over another layer", () => {
    expect(
      violationsOf("presentation/a.ts", 'const all = import.meta.glob("../infrastructure/**/*.ts");')
    ).toHaveLength(1);
  });

  it("catches a package in the two inner layers, and lets zod into the application", () => {
    expect(violationsOf("domain/a.ts", 'import { z } from "zod";')).toHaveLength(1);
    expect(violationsOf("application/a.ts", 'import { useState } from "react";')).toHaveLength(1);
    expect(violationsOf("application/a.ts", 'import { z } from "zod";')).toEqual([]);
  });

  it("catches a server-only module in the presentation layer", () => {
    expect(serverLeaksOf("presentation/a.tsx", 'import { x } from "@/presentation/x.server";')).toHaveLength(1);
  });

  it("accepts what the rule allows", () => {
    expect(violationsOf("infrastructure/a.ts", 'import { b } from "@/application/b";\nimport c from "./c";')).toEqual(
      []
    );
    expect(
      violationsOf("presentation/a.tsx", 'import { b } from "@/application/b";\nimport { useState } from "react";')
    ).toEqual([]);
    expect(violationsOf("main.ts", 'import { b } from "@/infrastructure/b";')).toEqual([]);
  });
});
