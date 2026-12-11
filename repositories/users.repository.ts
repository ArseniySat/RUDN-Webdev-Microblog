import { pool } from "../db/pool.ts";
import type { User, UserCreate, UserPatch } from "../types/models.ts";

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

export async function list(): Promise<User[]> {
  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users ORDER BY id ASC",
  );
  return result.rows.map(toUser);
}

export async function findById(id: number): Promise<User | null> {
  if (id > 2_147_483_647) return null;

  const result = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users WHERE id = $1",
    [id],
  );

  const row = result.rows[0];
  return row ? toUser(row) : null;
}

export async function create(input: UserCreate): Promise<User> {
  const result = await pool.query<UserRow>(
    `INSERT INTO users (email, display_name)
     VALUES ($1, $2)
     RETURNING id, email, display_name, created_at`,
    [input.email, input.displayName],
  );
  return toUser(result.rows[0]);
}

export async function update(id: number, patch: UserPatch): Promise<User | null> {
  if (id > 2_147_483_647) return null;

  const result = await pool.query<UserRow>(
    `UPDATE users
     SET email = COALESCE($2, email), display_name = COALESCE($3, display_name)
     WHERE id = $1
     RETURNING id, email, display_name, created_at`,
    [id, patch.email ?? null, patch.displayName ?? null],
  );
  const row = result.rows[0];
  return row ? toUser(row) : null;
}

export async function remove(id: number): Promise<boolean> {
  if (id > 2_147_483_647) return false;

  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return result.rowCount === 1;
}
