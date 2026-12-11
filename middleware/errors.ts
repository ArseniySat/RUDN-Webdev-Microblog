import type { ErrorRequestHandler, RequestHandler } from "express";

export const unknownRoute: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
};

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (typeof error === "object" && error !== null) {
    if ("code" in error && error.code === "23505") {
      res.status(409).json({ error: "Этот email уже занят" });
      return;
    }
    if ("type" in error && error.type === "entity.parse.failed") {
      res.status(400).json({ error: "Неверный формат JSON" });
      return;
    }
  }
  console.error(error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
};
