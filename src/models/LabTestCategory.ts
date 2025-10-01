// models/LabTestCategory.js
import mongoose from "mongoose";

const LabTestCategorySchema = new mongoose.Schema(
  {
    group: { type: String, required: true }, // Biochemistry, Hematology...
    name: { type: String, required: true }, // AST, ALT, Glucose...
    unit: { type: String, required: false }, // mg/dL, U/L...
    referenceRange: { type: String, required: false }, // 0-37
    price: { type: Number, required: true }, // Service fee
  },
  {
    timestamps: true,
    collection: "lab_test_categories",
  }
);

export default mongoose.model("LabTestCategory", LabTestCategorySchema);
