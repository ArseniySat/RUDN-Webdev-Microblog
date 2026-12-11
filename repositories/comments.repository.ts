import { pool } from "../db/pool.ts";
import type { Comment, CommentCreate, CommentPatch } from "../types/models.ts";

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  display_name: string;
  created_at: Date;
};

type OptionalCommentRow = CommentRow | { [K in keyof CommentRow]: null };
const columns = "c.id, c.post_id, c.body, c.author_id, u.display_name, c.created_at";

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: { id: row.author_id, displayName: row.display_name },
    createdAt: row.created_at.toISOString(),
  };
}

export async function listForPost(postId: number): Promise<Comment[] | null> {
  const { rows } = await pool.query<OptionalCommentRow>(
    `SELECT ${columns}
     FROM posts AS p
     LEFT JOIN comments AS c ON c.post_id = p.id
     LEFT JOIN users AS u ON u.id = c.author_id
     WHERE p.id = $1::bigint
     ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );
  if (rows.length === 0) return null;
  return rows.flatMap(row => row.id === null ? [] : [toComment(row)]);
}

export async function createForPost(postId: number, input: CommentCreate) {
  const { rows } = await pool.query<OptionalCommentRow>(
    `WITH target_post AS (
       SELECT id FROM posts WHERE id = $1::bigint FOR KEY SHARE
     ), target_author AS (
       SELECT id, display_name FROM users WHERE id = $3::bigint FOR KEY SHARE
     ), inserted AS (
       INSERT INTO comments (post_id, body, author_id)
       SELECT p.id, $2, a.id FROM target_post AS p CROSS JOIN target_author AS a
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT ${columns}
     FROM target_post AS p
     LEFT JOIN inserted AS c ON c.post_id = p.id
     LEFT JOIN target_author AS u ON u.id = c.author_id`,
    [postId, input.body, Math.min(input.authorId, Number.MAX_SAFE_INTEGER)],
  );
  const row = rows[0];
  return {
    postExists: row !== undefined,
    comment: row && row.id !== null ? toComment(row) : null,
  };
}

export async function update(id: number, input: CommentPatch): Promise<Comment | null> {
  const { rows } = await pool.query<CommentRow>(
    `UPDATE comments AS c SET body = $2
     FROM users AS u
     WHERE c.id = $1::bigint AND u.id = c.author_id
     RETURNING ${columns}`,
    [id, input.body],
  );
  return rows[0] ? toComment(rows[0]) : null;
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM comments WHERE id = $1::bigint", [id]);
  return result.rowCount === 1;
}
