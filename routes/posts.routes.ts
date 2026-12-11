import { json, Router } from "express";
import * as posts from "../controllers/posts.controller.ts";
import { validatePostCreate } from "../middleware/posts.validation.ts";

export const postsRouter = Router();
postsRouter.get("/posts", posts.list);
postsRouter.get("/posts/:id", posts.getById);
postsRouter.post("/posts", json(), validatePostCreate, posts.create);
