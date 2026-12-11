import { json, Router } from "express";
import * as users from "../controllers/users.controller.ts";
import { validateUserCreate, validateUserPatch } from "../middleware/users.validation.ts";

export const usersRouter = Router();

usersRouter.param("id", users.checkUserId);
usersRouter.get("/users", users.list);

usersRouter.get("/users/:id", users.getById);

usersRouter.post("/users", json(), validateUserCreate, users.create);
usersRouter.patch("/users/:id", json(), validateUserPatch, users.update);
usersRouter.delete("/users/:id", users.remove);
