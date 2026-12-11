import type { RequestHandler } from "express";

export const unknownRoute: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
};
