import express from "express"

import createwithdraw from "../controllers/Withdraw/create.js";
import getAllWithdrawals from "../controllers/Withdraw/getallwithdrawal.js";
import getWithdrawById from "../controllers/Withdraw/getwithdrawById.js";
import updateWithdrawal from "../controllers/Withdraw/updateWithdrawal.js";
import protect from "../utils/authMiddleware.js";

const withdrawRoute =express.Router();


withdrawRoute.post("/createwithdraw", protect, createwithdraw);
withdrawRoute.get("/getwithdraw",protect, getAllWithdrawals);
withdrawRoute.get("/getwithdrawal",protect, getWithdrawById);
withdrawRoute.patch("/withdraw/:id", protect, updateWithdrawal)
export default withdrawRoute;


