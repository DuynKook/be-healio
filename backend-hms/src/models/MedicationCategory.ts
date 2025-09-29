import mongoose from "mongoose";

const MedicationCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true, collection: "medication_categories" }
);

const MedicationCategory = mongoose.model(
  "MedicationCategory",
  MedicationCategorySchema
);
export default MedicationCategory;
