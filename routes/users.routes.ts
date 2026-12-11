import { json, Router } from "express";
import * as users from "../controllers/users.controller.ts";
import { validateUserCreate } from "../middleware/users.validation.ts";

export const usersRouter = Router();

usersRouter.get("/users", users.list);

usersRouter.get("/users/:id", users.getById);

usersRouter.post("/users", json(), validateUserCreate, users.create);
