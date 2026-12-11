import type { RequestHandler } from "express";

export const validateUserCreate: RequestHandler<object, unknown, unknown> = (req, res, next) => {
  const body = req.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ error: "Ожидается JSON-объект с полями email и displayName" });
    return;
  }

  const email = "email" in body && typeof body.email === "string" ? body.email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+$/u.test(email)) {
    res.status(400).json({ error: "Проверьте email: нужен один @ и текст с обеих сторон без пробелов" });
    return;
  }

  const displayName = "displayName" in body && typeof body.displayName === "string"
    ? body.displayName.trim()
    : "";
  if (displayName.length === 0 || Array.from(displayName).length > 50) {
    res.status(400).json({ error: "Имя должно содержать от 1 до 50 символов" });
    return;
  }

  req.body = { email, displayName };
  next();
};
