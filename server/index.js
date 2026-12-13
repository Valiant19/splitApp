//entry point to app
import dotenv from "dotenv";
import app from "./src/app.js";
import { connectDB } from "./src/db/index.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 3000;

app.use((req, res, next) => {
  console.log("incoming:", req.method, req.url);
  next();
});

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
  });
