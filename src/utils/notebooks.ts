export interface Notebook {
  id: string;
  title: string;
  paths: string[];
  createdAt: string;
}
export const notebooksKey = "yugala-notebooks-v1";
export function readNotebooks(): Notebook[] {
  try {
    const value = JSON.parse(localStorage.getItem(notebooksKey) ?? "[]");
    return Array.isArray(value)
      ? value
          .filter(
            (n) =>
              typeof n.id === "string" &&
              typeof n.title === "string" &&
              Array.isArray(n.paths),
          )
          .map((n) => ({
            ...n,
            paths: [
              ...new Set(n.paths.filter((p: unknown) => typeof p === "string")),
            ],
          }))
      : [];
  } catch {
    return [];
  }
}
