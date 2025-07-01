import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import { connectDb } from "./src/config/dbConfig.js";
import helmet from "helmet";
dotenv.config();

// Import your routes
import userRoutes from "./src/routes/userRoutes.js";
import categoryRoutes from "./src/routes/categoryRoutes.js";
import brandRoutes from "./src/routes/brandRoutes.js";
import unitRoutes from "./src/routes/unitRoutes.js";
import subscriptionRoutes from "./src/routes/subscriptionRoutes.js";
import productRoutes from "./src/routes/productRoutes.js";
import salesReturnRoutes from "./src/routes/salesReturnRoutes.js";
import billingRoutes from "./src/routes/billingRoutes.js";
import customerRoutes from "./src/routes/customerRoutes.js";
import rateLimit from "express-rate-limit";
import vendorRoute from "./src/routes/VendorRoutes.js";
import B2bRouter from "./src/routes/B2BRouters.js";
import salesRoutes from "./src/routes/salesRoutes.js";
import employeeRoutes from "./src/routes/employeeRoutes.js";
import withdrawRoutes from "./src/routes/withdrawalRoutes.js";
import productqtyRoute from "./src/routes/productqtyRoutes.js";
import dashboardRoutes from "./src/routes/dashboardRoutes.js";

const port = process.env.PORT || 5000;

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);

// Trust proxy to get correct IPs
app.set("trust proxy", 1);

const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: "Too many requests from this IP, please try again after an hour",
});
app.use("/api/users/v1/login", limiter);
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/api/users/v1", userRoutes);
app.use("/api/category/v1", categoryRoutes);
app.use("/api/brand/v1", brandRoutes);
app.use("/api/unit/v1", unitRoutes);
app.use("/api/subscriptions/v1", subscriptionRoutes);
app.use("/api/products/v1", productRoutes);
app.use("/api/salesreturn/v1", salesReturnRoutes);
app.use("/api/bills/v1", billingRoutes);
app.use("/api/customer/v1", customerRoutes);
app.use("/api/vendor/v1", vendorRoute);
app.use("/api/B2B/v1", B2bRouter);
app.use("/api/deletePurchase/v1", B2bRouter);
app.use("/api/sales/v1", salesRoutes);
app.use("/api/employees/v1", employeeRoutes);
app.use("/api/createwithdraw/v1", withdrawRoutes);
app.use("/api/getAllWithdrawals/v1", withdrawRoutes);
app.use("/api/getWithdrawById/v1", withdrawRoutes);
app.use("/api/updateWithdrawal/v1", withdrawRoutes);
app.use("/api/getAllProductQty/v1", productqtyRoute);
app.use("/api/dashboard/v1", dashboardRoutes);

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
