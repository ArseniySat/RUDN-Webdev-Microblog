import express from "express";
import { usersRouter } from "./routes/users.routes.ts";
import { handleError, unknownRoute } from "./middleware/errors.ts";

const app = express();
app.use(usersRouter);
app.use(unknownRoute);
app.use(handleError);

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Микроблог запущен на http://localhost:${port}`);
});
