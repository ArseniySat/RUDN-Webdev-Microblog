import { pool } from "../db/pool.ts";
import type { FeedQuery, Post, PostCreate, PostPatch } from "../types/models.ts";

type PostRow = {
  id: number;
  title: string;
  body: string;
  author_id: number;
  display_name: string;
  comments_count: string;
  created_at: Date;
};

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: { id: row.author_id, displayName: row.display_name },
    commentsCount: Number(row.comments_count),
    createdAt: row.created_at.toISOString(),
  };
}

function selectPosts(where: string): string {
  return `SELECT p.id, p.title, p.body, p.author_id, p.created_at, u.display_name,
           COUNT(c.id) AS comments_count
    FROM posts AS p
    JOIN users AS u ON u.id = p.author_id
    LEFT JOIN comments AS c ON c.post_id = p.id
    ${where}
    GROUP BY p.id, u.id`;
}

const sortOrder = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

export async function list(query: FeedQuery): Promise<Post[]> {
  if (query.q?.includes("\0")) return [];

  const filters: string[] = [];
  const values: (string | number)[] = [];
  if (query.authorId !== undefined) {
    values.push(query.authorId);
    filters.push(`p.author_id = $${values.length}::bigint`);
  }
  if (query.q) {
    values.push(query.q);
    filters.push(`strpos(lower(p.title), lower($${values.length})) > 0`);
  }
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const limitIndex = values.push(query.limit);
  const offset = (BigInt(query.page) - 1n) * BigInt(query.limit);
  const offsetIndex = values.push(offset.toString());

  const result = await pool.query<PostRow>(
    `${selectPosts(where)}
     ORDER BY ${sortOrder[query.sort]}
     LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    values,
  );
  return result.rows.map(toPost);
}

export async function findById(id: number): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    selectPosts("WHERE p.id = $1::bigint"),
    [id],
  );
  const row = result.rows[0];
  return row ? toPost(row) : null;
}

export async function create(input: PostCreate): Promise<Post | null> {
  if (input.authorId > 2_147_483_647) return null;

  const result = await pool.query<PostRow>(
    `WITH author AS (
       SELECT id, display_name FROM users WHERE id = $3 FOR KEY SHARE
     ), inserted AS (
       INSERT INTO posts (title, body, author_id)
       SELECT $1, $2, id FROM author
       RETURNING id, title, body, author_id, created_at
     )
     SELECT p.id, p.title, p.body, p.author_id, p.created_at,
            a.display_name, 0::bigint AS comments_count
     FROM inserted AS p JOIN author AS a ON a.id = p.author_id`,
    [input.title, input.body, input.authorId],
  );
  const row = result.rows[0];
  return row ? toPost(row) : null;
}

export async function update(id: number, patch: PostPatch): Promise<Post | null> {
  const result = await pool.query<PostRow>(
    `UPDATE posts AS p
     SET title = COALESCE($2, p.title), body = COALESCE($3, p.body)
     FROM users AS u
     WHERE p.id = $1::bigint AND u.id = p.author_id
     RETURNING p.id, p.title, p.body, p.author_id, p.created_at, u.display_name,
       (SELECT COUNT(*) FROM comments AS c WHERE c.post_id = p.id) AS comments_count`,
    [id, patch.title ?? null, patch.body ?? null],
  );
  const row = result.rows[0];
  return row ? toPost(row) : null;
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1::bigint", [id]);
  return result.rowCount === 1;
}
