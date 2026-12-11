import type { RequestHandler } from "express";
import { cleanText, validAuthorId } from "./fields.ts";

function validateCommentBody(mode: "create" | "patch"): RequestHandler<object, unknown, Record<string, unknown>> {
  return (req, res, next) => {
    const fields = req.body;
    if (typeof fields !== "object" || fields === null || Array.isArray(fields)) {
      res.status(400).json({ error: "Ожидается JSON-объект с полями комментария" });
      return;
    }
    const body = cleanText(fields.body, 1000);
    if (body === undefined) {
      res.status(400).json({ error: "Текст комментария должен содержать от 1 до 1000 символов" });
      return;
    }
    if (mode === "create") {
      if (!validAuthorId(fields.authorId)) {
        res.status(400).json({ error: "authorId должен быть положительным целым числом" });
        return;
      }
      req.body = { body, authorId: fields.authorId };
    } else {
      req.body = { body };
    }
    next();
  };
}

export const validateCommentCreate = validateCommentBody("create");
export const validateCommentPatch = validateCommentBody("patch");
