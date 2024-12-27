import express from "express";

import { selectProduct }  from "../controllers/productController/selectProduct.js"; // Correct import

const router = express.Router();

router.post("/select/:uuid", selectProduct); 

export default router;
