import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
  pname: { type: String, required: true },
  p_image: { type: String },
  brand: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Brand" },
    name: { type: String },
  },
  barcode_symbology: { type: String },
  product_code: { type: String, unique: true },
  purchase_price: { type: Number, required: true },
  selling_price: { type: Number, required: true },
  gst_percent: { type: Number, required: true },
  stock: { type: Number, required: true },
  selling_count: { type: Number, default: 0 },
  category: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    name: { type: String },
  },
  units: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "Unit", required: true },
    short_name: { type: String, required: true },
  },
  unit_price: { type: Number },
  // createdBy: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: "User",
  //   required: true,
  // },
  createdBy: { type: String, required: true },

  discount: { type: Number, default: 0 },

  stock_last_update: { type: Date, default: Date.now },
});

// Category Schema
const CategorySchema = new mongoose.Schema({
  category_name: { type: String, required: true },
  category_code: { type: String, unique: true, required: true },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  categoryImage: { type: String },
});

// Brand Schema
const BrandSchema = new mongoose.Schema({
  brand_name: { type: String, required: true },
  brandImage: { type: String },
  brand_description: { type: String },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

// Units Schema
const UnitSchema = new mongoose.Schema({
  unit_name: { type: String, required: true },
  short_name: { type: String, required: true }, 
});

// Label Generator Schema
const LabelSchema = new mongoose.Schema({
  product_code: { type: String, required: true },
  paper_size: { type: String, required: true },
});

// Export Models
export const Product = mongoose.model("Product", ProductSchema);
export const Category = mongoose.model("Category", CategorySchema);
export const Brand = mongoose.model("Brand", BrandSchema);
export const Unit = mongoose.model("Unit", UnitSchema);
export const Label = mongoose.model("Label", LabelSchema);
