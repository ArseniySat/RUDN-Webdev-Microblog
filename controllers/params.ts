import type { NextFunction, Request, Response } from "express";

export function positiveInteger(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) return undefined;
  const number = Number(value);
  return number > 0 ? Math.min(number, Number.MAX_SAFE_INTEGER) : undefined;
}

export type IdResponse = Response<unknown, { resourceId: number }>;

export function checkId(_req: Request, res: Response, next: NextFunction, rawId: string): void {
  const id = positiveInteger(rawId);
  if (id === undefined) {
    res.status(400).json({ error: "id должен быть положительным целым числом" });
    return;
  }
  res.locals.resourceId = id;
  next();
}
