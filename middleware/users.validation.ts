import type { RequestHandler } from "express";
import type { UserPatch } from "../types/models.ts";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateUserBody(mode: "create" | "patch"): RequestHandler<object, unknown, unknown> {
  return (req, res, next) => {
    const body = req.body;
    if (!isObject(body)) {
      res.status(400).json({ error: "Ожидается JSON-объект с полями email или displayName" });
      return;
    }

    const clean: UserPatch = {};
    if (mode === "create" || "email" in body) {
      const email = typeof body.email === "string" ? body.email.trim() : "";
      if (!/^[^\s@]+@[^\s@]+$/u.test(email)) {
        res.status(400).json({ error: "Проверьте email: нужен один @ и текст с обеих сторон без пробелов" });
        return;
      }
      clean.email = email;
    }

    if (mode === "create" || "displayName" in body) {
      const name = typeof body.displayName === "string" ? body.displayName.trim() : "";
      if (name.length === 0 || Array.from(name).length > 50) {
        res.status(400).json({ error: "Имя должно содержать от 1 до 50 символов" });
        return;
      }
      clean.displayName = name;
    }

    if (Object.keys(clean).length === 0) {
      res.status(400).json({ error: "Укажите хотя бы email или displayName" });
      return;
    }
    req.body = clean;
    next();
  };
}

export const validateUserCreate = validateUserBody("create");
export const validateUserPatch = validateUserBody("patch");
