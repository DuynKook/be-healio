import mongoose from "mongoose";

export const PrescriptionItemSchema = new mongoose.Schema({
  medicationName: { type: String, required: true }, // chỉ lưu tên thuốc
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  duration: { type: String, required: true },
  quantity: { type: Number, required: true },
  instructions: { type: String },
});

const PrescriptionItem = mongoose.model(
  "Prescription_Item",
  PrescriptionItemSchema
);
export default PrescriptionItem;
