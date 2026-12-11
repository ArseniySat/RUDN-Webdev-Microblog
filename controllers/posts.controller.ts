import type { Request, Response } from "express";
import * as posts from "../services/posts.service.ts";
import type { FeedQuery, PostCreate, PostPatch } from "../types/models.ts";
import { positiveInteger, type IdResponse } from "./params.ts";

function readFeedQuery(query: Request["query"]): FeedQuery | string {
  const result: FeedQuery = { sort: "new", page: 1, limit: 10 };
  if (query.authorId !== undefined) {
    const authorId = positiveInteger(query.authorId);
    if (authorId === undefined) return "authorId должен быть положительным целым числом";
    result.authorId = authorId;
  }
  if (query.q !== undefined) {
    if (typeof query.q !== "string") return "Параметр q должен быть строкой";
    result.q = query.q.trim();
  }
  if (query.sort !== undefined) {
    const sort = typeof query.sort === "string" ? query.sort.trim() : undefined;
    if (sort !== "new" && sort !== "old" && sort !== "title") {
      return "Для sort допустимы только new, old и title";
    }
    result.sort = sort;
  }
  if (query.page !== undefined) {
    const page = positiveInteger(query.page);
    if (page === undefined) return "page должен быть положительным целым числом";
    result.page = page;
  }
  if (query.limit !== undefined) {
    const limit = positiveInteger(query.limit);
    if (limit === undefined || limit > 50) return "limit должен быть целым числом от 1 до 50";
    result.limit = limit;
  }
  return result;
}

export async function list(req: Request, res: Response): Promise<void> {
  const query = readFeedQuery(req.query);
  if (typeof query === "string") {
    res.status(400).json({ error: query });
    return;
  }
  res.json(await posts.list(query));
}

export async function getById(_req: Request, res: IdResponse): Promise<void> {
  const post = await posts.getById(res.locals.resourceId);
  if (!post) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }
  res.json(post);
}

export async function create(
  req: Request<object, unknown, PostCreate>,
  res: Response,
): Promise<void> {
  const post = await posts.create(req.body);
  if (!post) {
    res.status(400).json({ error: "Автор с таким id не найден" });
    return;
  }
  res.status(201).json(post);
}

export async function update(
  req: Request<{ id: string }, unknown, PostPatch>,
  res: IdResponse,
): Promise<void> {
  const post = await posts.update(res.locals.resourceId, req.body);
  if (!post) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }
  res.json(post);
}

export async function remove(_req: Request, res: IdResponse): Promise<void> {
  if (!await posts.remove(res.locals.resourceId)) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }
  res.status(204).end();
}
