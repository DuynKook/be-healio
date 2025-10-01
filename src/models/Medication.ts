import mongoose from "mongoose";

const MedicationSchema = new mongoose.Schema(
  {
    medicationCode: { type: String, required: false },
    name: { type: String, required: true }, // Tên thương mại hoặc hoạt chất
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicationCategory",
      required: false,
    },
    ingredient: { type: String }, // Thành phần hoạt chất
    unit: { type: String, required: true }, // Viên, ống, chai...
    usage: { type: String }, // Công dụng / chỉ định
    purchasePrice: { type: Number, default: 0 },
    salePrice: { type: Number, default: 0 },
    stock: { type: Number, default: 0 }, // Số lượng tồn kho
    stockAlertQuantity: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    expiryDate: { type: Date }, // hạn dùng
    batchNumber: { type: String }, // số lô
  },
  { timestamps: true, collection: "medications" }
);

const Medication = mongoose.model("Medication", MedicationSchema);
export default Medication;
