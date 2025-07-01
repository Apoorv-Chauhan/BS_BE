import { Unit } from "../../../models/Product.js";
import units from "../../../data/units.js";

const seedUnits = async (req, res) => {
  try {
    await Unit.insertMany(units);

    res.status(200).json({success: true,
      message: "Units seeded successfully",
    });
  } catch (error) {
    console.error("Error seeding units:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
const getAllUnits = async (req, res) => {
  try {
    const units = await Unit.find();
    res.status(200).json({success: false,message:"Units retrieved successfully",units:units});
  } catch (error) {
    console.error("Error fetching units:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getUnitById = async (req, res) => {
  try {
    const unit = await Unit.findById(req.params.id);
    if (!unit) {
      return res.status(404).json({ success: false,message: "Unit not found" });
    }
    res.status(200).json({success: false,message:unit});
  } catch (error) {
    console.error("Error fetching unit by ID:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export { getAllUnits, getUnitById, seedUnits };
