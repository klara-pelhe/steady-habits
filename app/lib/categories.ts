export const CATEGORY_IDS = [
  "work",
  "personal",
  "fitness",
  "cooking",
  "wellbeing",
  "learning",
] as const;

export const PRIMARY_CATEGORY_IDS = ["work", "personal", "fitness"] as const;
export const SECONDARY_CATEGORY_IDS = [
  "cooking",
  "wellbeing",
  "learning",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && CATEGORY_IDS.includes(value as CategoryId);
}
