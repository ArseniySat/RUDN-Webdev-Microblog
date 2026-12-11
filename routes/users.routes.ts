import { Router } from "express";
import * as users from "../controllers/users.controller.ts";

export const usersRouter = Router();

usersRouter.get("/users", users.list);

usersRouter.get("/users/:id", users.getById);
