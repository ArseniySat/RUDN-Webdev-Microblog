export interface User {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export type UserCreate = Pick<User, "email" | "displayName">;
export type UserPatch = Partial<UserCreate>;

export type Author = Pick<User, "id" | "displayName">;

export interface Post {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
}

export type PostCreate = Pick<Post, "title" | "body"> & { authorId: number };

export type PostPatch = Partial<Pick<Post, "title" | "body">>;

export interface Comment {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
}

export type CommentPatch = Pick<Comment, "body">;
export type CommentCreate = CommentPatch & { authorId: number };

export interface FeedQuery {
  authorId?: number;
  q?: string;
  sort: "new" | "old" | "title";
  limit: number;
  page: number;
}
