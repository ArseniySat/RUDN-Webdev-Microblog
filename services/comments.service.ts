import * as comments from "../repositories/comments.repository.ts";
import type { Comment, CommentCreate, CommentPatch } from "../types/models.ts";

export function listForPost(postId: number): Promise<Comment[] | null> {
  return comments.listForPost(postId);
}

export function createForPost(postId: number, input: CommentCreate) {
  return comments.createForPost(postId, input);
}

export function update(id: number, input: CommentPatch): Promise<Comment | null> {
  return comments.update(id, input);
}

export function remove(id: number): Promise<boolean> {
  return comments.remove(id);
}
