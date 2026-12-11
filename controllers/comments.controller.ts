import type { Request } from "express";
import * as comments from "../services/comments.service.ts";
import type { CommentCreate, CommentPatch } from "../types/models.ts";
import type { IdResponse } from "./params.ts";

export async function listForPost(_req: Request, res: IdResponse): Promise<void> {
  const items = await comments.listForPost(res.locals.resourceId);
  if (items === null) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }
  res.json(items);
}

export async function createForPost(
  req: Request<object, unknown, CommentCreate>,
  res: IdResponse,
): Promise<void> {
  const result = await comments.createForPost(res.locals.resourceId, req.body);
  if (!result.postExists) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }
  if (!result.comment) {
    res.status(400).json({ error: "Автор с таким id не найден" });
    return;
  }
  res.status(201).json(result.comment);
}

export async function update(
  req: Request<object, unknown, CommentPatch>,
  res: IdResponse,
): Promise<void> {
  const comment = await comments.update(res.locals.resourceId, req.body);
  if (!comment) {
    res.status(404).json({ error: "Комментарий не найден" });
    return;
  }
  res.json(comment);
}

export async function remove(_req: Request, res: IdResponse): Promise<void> {
  if (!await comments.remove(res.locals.resourceId)) {
    res.status(404).json({ error: "Комментарий не найден" });
    return;
  }
  res.status(204).end();
}
