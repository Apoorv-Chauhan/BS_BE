import express from "express";
import {
  getAllUnits,
  getUnitById,
  seedUnits,
} from "../controllers/Inventory/Units/unitController.js";

const router = express.Router();

router.post("/seedmany", seedUnits);

router.get("/", getAllUnits);

router.get("/:id", getUnitById);

export default router;
