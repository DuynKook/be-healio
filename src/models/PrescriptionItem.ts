import mongoose from "mongoose";

const PrescriptionItemSchema = new mongoose.Schema(
  {
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medication",
      required: true,
    },
    dosage: { type: String, required: true }, // liều dùng
    frequency: { type: String, required: true }, // Số lần dùng: Sáng 1, Chiều 1
    duration: { type: String, required: true }, // Số ngày: 5 ngày
    quantity: { type: Number, required: true }, // Tổng số viên
    instructions: { type: String }, // Ghi chú thêm

    // // Giá và tiền
    // price: { type: Number, default: 0 }, // giá tại thời điểm kê
  },
  { _id: true, collection: "prescription_items", timestamps: true }
);

const PrescriptionItem = mongoose.model(
  "PrescriptionItem",
  PrescriptionItemSchema
);
export default PrescriptionItem;
