import { Router } from "express";
import * as posts from "../controllers/posts.controller.ts";

export const postsRouter = Router();
postsRouter.get("/posts", posts.list);
postsRouter.get("/posts/:id", posts.getById);
