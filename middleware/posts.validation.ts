import type { RequestHandler } from "express";

function cleanText(value: unknown, maximum: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text || text.includes("\0") || Array.from(text).length > maximum) return undefined;
  return text;
}

export const validatePostCreate: RequestHandler<object, unknown, Record<string, unknown>> = (
  req, res, next,
) => {
  const fields = req.body;
  if (typeof fields !== "object" || fields === null || Array.isArray(fields)) {
    res.status(400).json({ error: "Ожидается JSON-объект с полями title, body и authorId" });
    return;
  }
  const title = cleanText(fields.title, 100);
  if (title === undefined) {
    res.status(400).json({ error: "Заголовок должен содержать от 1 до 100 символов" });
    return;
  }
  const body = cleanText(fields.body, 5000);
  if (body === undefined) {
    res.status(400).json({ error: "Текст поста должен содержать от 1 до 5000 символов" });
    return;
  }
  const authorId = fields.authorId;
  if (typeof authorId !== "number" || !Number.isInteger(authorId) || authorId < 1) {
    res.status(400).json({ error: "authorId должен быть положительным целым числом" });
    return;
  }
  req.body = { title, body, authorId };
  next();
};
