import express from "express"

import createwithdraw from "../controllers/withdrawController/create.js";
import getAllWithdrawals from "../controllers/withdrawController/getallwithdrawal.js";
import getWithdrawById from "../controllers/withdrawController/getwithdrawById.js";
import { updateWithdrawal } from  "../controllers/withdrawController/updateWithdrawal.js";
import protect from "../utils/authMiddleware.js";

const withdrawRoute =express.Router();


withdrawRoute.post("/createwithdraw", protect, createwithdraw);
withdrawRoute.get("/getwithdraw",protect, getAllWithdrawals);
withdrawRoute.get("/getwithdrawal",protect, getWithdrawById);
withdrawRoute.put("/withdrawal1",protect, updateWithdrawal);

export default withdrawRoute;


