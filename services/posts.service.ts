import * as posts from "../repositories/posts.repository.ts";
import type { FeedQuery, Post, PostCreate } from "../types/models.ts";

export function list(query: FeedQuery): Promise<Post[]> {
  return posts.list(query);
}

export function getById(id: number): Promise<Post | null> {
  return posts.findById(id);
}

export function create(input: PostCreate): Promise<Post | null> {
  return posts.create(input);
}
