import type { Request, Response } from "express";
import * as users from "../services/users.service.ts";

export async function list(_req: Request, res: Response): Promise<void> {
  const result = await users.list();
  res.json(result);
}
