import { json, Router } from "express";
import * as comments from "../controllers/comments.controller.ts";
import { checkId } from "../controllers/params.ts";
import { validateCommentCreate, validateCommentPatch } from "../middleware/comments.validation.ts";

export const commentsRouter = Router();
commentsRouter.param("postId", checkId);
commentsRouter.param("id", checkId);
commentsRouter.get("/posts/:postId/comments", comments.listForPost);
commentsRouter.post("/posts/:postId/comments", json(), validateCommentCreate, comments.createForPost);
commentsRouter.patch("/comments/:id", json(), validateCommentPatch, comments.update);
commentsRouter.delete("/comments/:id", comments.remove);
