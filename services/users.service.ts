import * as users from "../repositories/users.repository.ts";
import type { User, UserCreate, UserPatch } from "../types/models.ts";

export function list(): Promise<User[]> {
  return users.list();
}

export function getById(id: number): Promise<User | null> {
  return users.findById(id);
}

export function create(input: UserCreate): Promise<User> {
  return users.create(input);
}

export function update(id: number, patch: UserPatch): Promise<User | null> {
  return users.update(id, patch);
}

export function remove(id: number): Promise<boolean> {
  return users.remove(id);
}
