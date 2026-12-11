import * as users from "../repositories/users.repository.ts";
import type { User } from "../types/models.ts";

export function list(): Promise<User[]> {
  return users.list();
}
