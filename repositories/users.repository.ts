import { pool } from "../db/pool.ts";
import type { User } from "../types/models.ts";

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
