// models/ImagingDiagnosticCategory.js
import mongoose from "mongoose";

const ImagingDiagnosticCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // Chest X-ray, Brain CT...
    modality: { type: String, required: true }, // X-ray, CT, MRI...
    bodyPart: { type: String, required: true }, // Chest, Abdomen...
    price: { type: Number, required: true }, // Service fee
  },
  {
    timestamps: true,
    collection: "imaging_diagnostic_categories",
  }
);

export default mongoose.model(
  "ImagingDiagnosticCategory",
  ImagingDiagnosticCategorySchema
);
