import type { Request, Response } from "express";
import * as users from "../services/users.service.ts";

export async function list(_req: Request, res: Response): Promise<void> {
  const result = await users.list();
  res.json(result);
}

export async function getById(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  const rawId = req.params.id;
  const id = Number(rawId);

  if (!/^[0-9]+$/.test(rawId) || id < 1) {
    res.status(400).json({ error: "id должен быть положительным целым числом" });
    return;
  }

  const user = await users.getById(id);
  if (!user) {
    res.status(404).json({ error: "Пользователь не найден" });
    return;
  }

  res.json(user);
}
