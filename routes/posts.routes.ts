import { json, Router } from "express";
import * as posts from "../controllers/posts.controller.ts";
import { validatePostCreate, validatePostPatch } from "../middleware/posts.validation.ts";

export const postsRouter = Router();
postsRouter.param("id", posts.checkPostId);
postsRouter.get("/posts", posts.list);
postsRouter.get("/posts/:id", posts.getById);
postsRouter.post("/posts", json(), validatePostCreate, posts.create);
postsRouter.patch("/posts/:id", json(), validatePostPatch, posts.update);
