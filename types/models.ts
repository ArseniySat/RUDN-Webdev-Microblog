export interface User {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export type UserCreate = Pick<User, "email" | "displayName">;
export type UserPatch = Partial<UserCreate>;
