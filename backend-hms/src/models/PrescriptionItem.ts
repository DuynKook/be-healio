import mongoose from "mongoose";

const PrescriptionItemSchema = new mongoose.Schema(
  {
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medication",
      required: true,
    },
    dosage: { type: String, required: true }, // 500mg
    frequency: { type: String, required: true }, // Sáng 1, Chiều 1
    duration: { type: String, required: true }, // 5 ngày
    quantity: { type: Number, required: true }, // Tổng số viên
    instructions: { type: String }, // Ghi chú thêm
  },
  { _id: true }
);

const PrescriptionItem = mongoose.model("PrescriptionItem", PrescriptionItemSchema);
export default PrescriptionItem;
