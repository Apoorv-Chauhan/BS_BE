import express from "express"
import  handleWithdrawal from "../controllers/withdrawController/create.js"
import protect from "../utils/authMiddleware.js";
const withdrawRoute =express.Router();


withdrawRoute.post("/createwithdraw", protect,handleWithdrawal);


export default withdrawRoute;


