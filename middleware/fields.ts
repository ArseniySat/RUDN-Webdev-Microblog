export function cleanText(value: unknown, maximum: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text || text.includes("\0") || Array.from(text).length > maximum) return undefined;
  return text;
}

export function validAuthorId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}
