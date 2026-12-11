import type { ErrorRequestHandler, RequestHandler } from "express";

export const unknownRoute: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
};

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
};
