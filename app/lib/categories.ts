export const CATEGORY_IDS = [
  "work",
  "fitness",
  "cooking",
  "wellbeing",
  "learning",
  "personal",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && CATEGORY_IDS.includes(value as CategoryId);
}
