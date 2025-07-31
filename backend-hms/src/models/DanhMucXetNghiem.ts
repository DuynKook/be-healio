import mongoose from "mongoose";

const DanhMucXetNghiemSchema = new mongoose.Schema({
  nhom: { type: String, required: true }, // Sinh hóa, Huyết học...
  ten: { type: String, required: true },  // AST, ALT, Glucose...
  donVi: { type: String, required: false }, // mg/dL, U/L...
  giaTriThamChieu: { type: String, required: false } // 0-37
}, {
  timestamps: true,
  collection: "danh_muc_xet_nghiem",
});

export default mongoose.model("DanhMucXetNghiem", DanhMucXetNghiemSchema);
