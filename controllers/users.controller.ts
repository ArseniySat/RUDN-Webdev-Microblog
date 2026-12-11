import type { NextFunction, Request, Response } from "express";
import * as users from "../services/users.service.ts";
import type { UserCreate, UserPatch } from "../types/models.ts";

export async function list(_req: Request, res: Response): Promise<void> {
  const result = await users.list();
  res.json(result);
}

export function checkUserId(_req: Request, res: Response, next: NextFunction, rawId: string): void {
  if (!/^[0-9]+$/.test(rawId) || Number(rawId) < 1) {
    res.status(400).json({ error: "id должен быть положительным целым числом" });
    return;
  }
  next();
}

export async function getById(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  const user = await users.getById(Number(req.params.id));
  if (!user) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.json(user);
}

export async function create(
  req: Request<object, unknown, UserCreate>,
  res: Response,
): Promise<void> {
  const user = await users.create(req.body);
  res.status(201).json(user);
}

export async function update(
  req: Request<{ id: string }, unknown, UserPatch>,
  res: Response,
): Promise<void> {
  const user = await users.update(Number(req.params.id), req.body);
  if (!user) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }
  res.json(user);
}

export async function remove(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  const deleted = await users.remove(Number(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }
  res.status(204).end();
}
