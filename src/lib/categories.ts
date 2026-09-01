export const CATEGORIES = [
  { id: "foundations", title: "Foundations" },
  { id: "decomposition-and-design", title: "Decomposition & Design" },
  { id: "communication", title: "Communication" },
  { id: "data-and-consistency", title: "Data & Consistency" },
  { id: "resilience-and-operations", title: "Resilience & Operations" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryMeta(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}
