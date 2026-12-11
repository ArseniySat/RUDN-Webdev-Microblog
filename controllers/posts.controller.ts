import type { NextFunction, Request, Response } from "express";
import * as posts from "../services/posts.service.ts";
import type { FeedQuery, PostCreate, PostPatch } from "../types/models.ts";

function positiveInteger(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) return undefined;
  const number = Number(value);
  return number > 0 ? Math.min(number, Number.MAX_SAFE_INTEGER) : undefined;
}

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

type PostResponse = Response<unknown, { postId: number }>;

export function checkPostId(_req: Request, res: Response, next: NextFunction, rawId: string): void {
  const id = positiveInteger(rawId);
  if (id === undefined) {
    res.status(400).json({ error: "id должен быть положительным целым числом" });
    return;
  }
  res.locals.postId = id;
  next();
}

export async function getById(_req: Request, res: PostResponse): Promise<void> {
  const post = await posts.getById(res.locals.postId);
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
  res: PostResponse,
): Promise<void> {
  const post = await posts.update(res.locals.postId, req.body);
  if (!post) {
    res.status(404).json({ error: "Пост не найден" });
    return;
  }
  res.json(post);
}
