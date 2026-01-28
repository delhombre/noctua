const defaultExtras = ["chill", "sleep", "study", "focus", "calm"];

export const expandTags = (tags: string[], extras: string[] = defaultExtras): string[] => {
  const result: string[] = [];
  const seen = new Set<string>();

  for (const tag of [...tags, ...extras]) {
    const normalized = tag.trim();
    if (!normalized) {
      continue;
    }

    if (seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    result.push(normalized);
  }

  return result;
};
