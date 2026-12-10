import { posix } from "node:path";

export const LAYERS = ["domain", "application", "infrastructure", "presentation"] as const;
export type Layer = (typeof LAYERS)[number];

/**
 * What each layer may import from another folder of `src/`. Anything else is a violation.
 * Files outside these folders (the composition root `main.ts`, framework routes) may import
 * any layer: that is where adapters are wired to ports.
 */
const ALLOWED: Record<Layer, readonly Layer[]> = {
  application: ["domain", "application"],
  domain: ["domain"],
  infrastructure: ["domain", "application", "infrastructure"],
  presentation: ["domain", "application", "presentation"],
};

/** Packages the two inner layers may import. They hold rules, not frameworks. */
const INNER_PACKAGES: Record<"domain" | "application", readonly string[]> = {
  application: ["zod"],
  domain: [],
};

/**
 * Every module specifier of a source file: `import ... from`, `export ... from`, a bare
 * `import "x"`, `import("x")` with a plain or template string, and the patterns of
 * `import.meta.glob`.
 */
const SPECIFIER_PATTERNS: readonly RegExp[] = [
  /(?:import|export)\s[^"'`;]*?from\s*["']([^"']+)["']/g,
  /import\s*["']([^"']+)["']/g,
  /import\(\s*["'`]([^"'`]+)["'`]/g,
  /import\.meta\.glob(?:<[^>]*>)?\(\s*\[?\s*["'`]([^"'`]+)["'`]/g,
];

export function importsOf(source: string): string[] {
  return SPECIFIER_PATTERNS.flatMap((pattern) =>
    [...source.matchAll(pattern)].flatMap((match) => (match[1] ? [match[1]] : []))
  );
}

function isLayer(value: string | undefined): value is Layer {
  return LAYERS.some((layer) => layer === value);
}

export function layerOf(file: string): Layer | undefined {
  const [first] = file.split("/");
  return isLayer(first) ? first : undefined;
}

/** The path inside `src/` a specifier points to, or undefined for a package or a path outside `src/`. */
function targetOf(file: string, specifier: string): string | undefined {
  if (specifier.startsWith("@/")) {
    return specifier.slice(2);
  }
  if (specifier.startsWith(".")) {
    const resolved = posix.normalize(posix.join(posix.dirname(file), specifier));
    return resolved.startsWith("..") ? undefined : resolved;
  }
}

function isPackage(specifier: string): boolean {
  return !(specifier.startsWith("@/") || specifier.startsWith(".") || specifier.startsWith("/"));
}

/**
 * The imports of one file that break the dependency rule. `file` is its path inside `src/`, with
 * forward slashes. Relative imports are resolved, so `../infrastructure/x` counts like `@/infrastructure/x`.
 */
export function violationsOf(file: string, source: string): string[] {
  const layer = layerOf(file);
  if (!layer) {
    return [];
  }
  return importsOf(source).flatMap((specifier) => {
    const target = targetOf(file, specifier);
    if (target !== undefined) {
      const targetLayer = layerOf(target);
      const allowed = targetLayer !== undefined && ALLOWED[layer].includes(targetLayer);
      return allowed ? [] : [`${file} imports ${specifier}`];
    }
    if (isPackage(specifier) && (layer === "domain" || layer === "application")) {
      return INNER_PACKAGES[layer].includes(specifier) ? [] : [`${file} imports the package ${specifier}`];
    }
    return [];
  });
}

/** Server-only modules (`*.server`) must never be imported by the presentation layer. */
export function serverLeaksOf(file: string, source: string): string[] {
  if (layerOf(file) !== "presentation") {
    return [];
  }
  return importsOf(source)
    .filter((specifier) => specifier.includes(".server"))
    .map((specifier) => `${file} imports ${specifier}`);
}
