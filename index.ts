import express from "express";
import { unknownRoute } from "./middleware/errors.ts";

const app = express();
app.use(unknownRoute);

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => {
  console.log(`Микроблог запущен на http://localhost:${port}`);
});
