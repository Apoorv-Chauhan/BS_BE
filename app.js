import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import { connectDb } from "./src/config/dbConfig.js";
dotenv.config();

// Import your routes
import userRoutes from "./src/routes/userRoutes.js";

const port = process.env.PORT || 5000;

const app = express();

app.use(cors());
app.use(express.json()); // Allows handling JSON payloads in other routes
app.use(express.urlencoded({ extended: true }));
app.use("/api/users", userRoutes);

// Start server
async function startServer() {
  try {
    await connectDb();
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start the server:", error);
  }
}

startServer();
