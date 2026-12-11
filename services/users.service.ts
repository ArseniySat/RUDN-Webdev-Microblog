import * as users from "../repositories/users.repository.ts";
import type { User, UserCreate } from "../types/models.ts";

export function list(): Promise<User[]> {
  return users.list();
}

export function getById(id: number): Promise<User | null> {
  return users.findById(id);
}

export function create(input: UserCreate): Promise<User> {
  return users.create(input);
}
