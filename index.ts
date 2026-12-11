import express from "express";
import { commentsRouter } from "./routes/comments.routes.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { usersRouter } from "./routes/users.routes.ts";
import { handleError, unknownRoute } from "./middleware/errors.ts";

const app = express();
app.use(usersRouter);
app.use(postsRouter);
app.use(commentsRouter);
app.use(unknownRoute);
app.use(handleError);

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Микроблог запущен на http://localhost:${port}`);
});
