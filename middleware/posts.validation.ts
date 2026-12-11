import type { RequestHandler } from "express";
import type { PostCreate } from "../types/models.ts";

function cleanText(value: unknown, maximum: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  if (!text || text.includes("\0") || Array.from(text).length > maximum) return undefined;
  return text;
}

function validatePostBody(mode: "create" | "patch"): RequestHandler<object, unknown, Record<string, unknown>> {
  return (req, res, next) => {
    const fields = req.body;
    if (typeof fields !== "object" || fields === null || Array.isArray(fields)) {
      res.status(400).json({ error: "Ожидается JSON-объект с полями поста" });
      return;
    }
    const clean: Partial<PostCreate> = {};
    if (mode === "create" || "title" in fields) {
      const title = cleanText(fields.title, 100);
      if (title === undefined) {
        res.status(400).json({ error: "Заголовок должен содержать от 1 до 100 символов" });
        return;
      }
      clean.title = title;
    }
    if (mode === "create" || "body" in fields) {
      const body = cleanText(fields.body, 5000);
      if (body === undefined) {
        res.status(400).json({ error: "Текст поста должен содержать от 1 до 5000 символов" });
        return;
      }
      clean.body = body;
    }
    if (mode === "create") {
      const authorId = fields.authorId;
      if (typeof authorId !== "number" || !Number.isInteger(authorId) || authorId < 1) {
        res.status(400).json({ error: "authorId должен быть положительным целым числом" });
        return;
      }
      clean.authorId = authorId;
    }
    if (clean.title === undefined && clean.body === undefined) {
      res.status(400).json({ error: "Укажите хотя бы title или body" });
      return;
    }
    req.body = clean;
    next();
  };
}

export const validatePostCreate = validatePostBody("create");
export const validatePostPatch = validatePostBody("patch");
