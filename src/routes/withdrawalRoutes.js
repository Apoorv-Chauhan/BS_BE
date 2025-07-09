import express from "express"

import createwithdraw from "../controllers/Withdraw/create.js";
import getAllWithdrawals from "../controllers/Withdraw/getallwithdrawal.js";
import getWithdrawById from "../controllers/Withdraw/getwithdrawById.js";
import updateWithdrawal from "../controllers/Withdraw/updateWithdrawal.js";
import protect from "../utils/authMiddleware.js";
import referralBonus from "../controllers/Withdraw/referral.js";
import { getWalletBalance } from "../controllers/Withdraw/getbalance.js";
import { getReferralCount } from "../controllers/Withdraw/refercount.js";
const withdrawRoute =express.Router();


withdrawRoute.post("/createwithdraw", protect, createwithdraw);
withdrawRoute.get("/getwithdraw",protect, getAllWithdrawals);
withdrawRoute.get("/getwithdrawal",protect, getWithdrawById);
withdrawRoute.patch("/withdraw/:id", protect, updateWithdrawal);
withdrawRoute.post("/referral", protect, referralBonus);
withdrawRoute.get("/balancecheck", protect, getWalletBalance);
withdrawRoute.get("/referCount", protect, getReferralCount);
export default withdrawRoute;


