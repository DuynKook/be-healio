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
    unit: { type: String }, // viên, ống, chai...
    instructions: { type: String }, // Ghi chú thêm

    // Giá và tiền
    price: { type: Number, default: 0 }, // giá tại thời điểm kê
    subTotal: { type: Number, default: 0 }, // quantity * price

    // Quản lý phát thuốc
    dispensedQuantity: { type: Number, default: 0 }, // số lượng đã phát
    status: {
      type: String,
      enum: [
        "PENDING",
        "DISPENSED",
        "OUT_OF_STOCK",
        "REPLACED",
        "PARTIALLY_DISPENSED",
      ],
      default: "PENDING",
    },
  },
  { _id: true, collection: "prescription_items", timestamps: true }
);

const PrescriptionItem = mongoose.model(
  "PrescriptionItem",
  PrescriptionItemSchema
);
export default PrescriptionItem;
