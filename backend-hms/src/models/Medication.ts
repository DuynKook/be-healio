import mongoose from "mongoose";

const MedicationSchema = new mongoose.Schema(
  {
    maThuoc: {type: String, required: true},
    name: { type: String, required: true }, // Tên thương mại hoặc hoạt chất
    ingredient: { type: String }, // Thành phần hoạt chất
    description: { type: String }, // Mô tả/ghi chú
    unit: { type: String, required: true }, // Viên, ống, chai...
    usage: { type: String }, // Công dụng / chỉ định
    giaNhap: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
    stock: { type: Number, default: 0 }, // Số lượng tồn kho
    soLuongCanhBao: { type: Number, default: 0 },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
  },
  { timestamps: true }
);

const Medication = mongoose.model("Medication", MedicationSchema);
export default Medication;
