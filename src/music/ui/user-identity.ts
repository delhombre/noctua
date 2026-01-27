export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

const defaultKey = "noctua-user-id";

const defaultGenerator = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random());

export const getOrCreateUserId = (
  storage: StorageLike,
  generate: () => string = defaultGenerator,
  key: string = defaultKey
): string => {
  const existing = storage.getItem(key);

  if (existing) {
    return existing;
  }

  const next = generate();
  storage.setItem(key, next);
  return next;
};
