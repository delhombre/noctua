export type CatalogKind = "jamendo" | "local";

export const resolveCatalogKind = (clientId?: string): CatalogKind => {
  if (clientId?.trim()) {
    return "jamendo";
  }

  return "local";
};
