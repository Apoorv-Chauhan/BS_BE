import express from "express"
import  handleWithdrawal from "../controllers/withdrawController/create.js"
import protect from "../utils/authMiddleware.js";
import getAllWithdrawals from "../controllers/withdrawController/getallwithdrawal.js";
import getWithdrawById from "../controllers/withdrawController/getwithdrawById.js";
const withdrawRoute =express.Router();


withdrawRoute.post("/createwithdraw", protect,handleWithdrawal);
withdrawRoute.get("/withdrawals", protect, getAllWithdrawals);
withdrawRoute.get("/withdrawalsId", protect, getWithdrawById);
export default withdrawRoute;


