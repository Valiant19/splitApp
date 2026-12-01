import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./config/db.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Server is running"));

const PORT = process.env.PORT || 5000;

connectToMongoDB()
  .then(() =>
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`)),
  )
  .catch((err) => {
    console.error("DB connection failed:", err);
    process.exit(1);
  });
