import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
// import path from "path";
import { connectDb } from "./src/config/dbConfig.js";
dotenv.config();

// Import your routes
import userRoutes from "./src/routes/userRoutes.js";
import categoryRoutes from "./src/routes/categoryRoutes.js";
import subscriptionRoutes from "./src/routes/subscriptionRoutes.js";
import brandRoutes from "./src/routes/brandRoutes.js";
import unitRoutes from "./src/routes/unitRoutes.js";


const port = process.env.PORT || 5000;

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/api/users/v1", userRoutes);
app.use("/api/category/v1", categoryRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/brand/v1", brandRoutes);
app.use("/api/unit/v1", unitRoutes);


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