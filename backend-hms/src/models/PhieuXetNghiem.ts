// models/PhieuXetNghiem.js
import mongoose from "mongoose";

const XetNghiemItemSchema = new mongoose.Schema(
  {
    danhMucXetNghiemId: {
      type: mongoose.Types.ObjectId,
      ref: "DanhMucXetNghiem",
      required: true,
    },

    // Snapshot thông tin từ danh mục
    tenXetNghiem: { type: String, required: true },
    nhom: { type: String },
    donVi: { type: String },
    giaTriThamChieu: { type: String },

    // Kết quả thực tế
    ketQua: { type: String },
    ketQuaTienSu: { type: String }, // nếu lưu được kết quả lần trước
    ghiChu: { type: String },

    // Thông tin nhập kết quả
    nguoiNhapKetQuaId: { type: mongoose.Types.ObjectId, ref: "User" },
    ngayNhapKetQua: { type: Date },
  },
  { _id: true }
);

const PhieuXetNghiemSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },
    benhNhanId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    bacSiChiDinhId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },

    soThuTu: { type: Number, required: true }, // <-- thêm trường này

    ngayChiDinh: { type: Date, default: Date.now },
    ngayLayMau: { type: Date },
    ngayTraKetQua: { type: Date },

    // coSoVatChatId: { type: mongoose.Types.ObjectId, ref: "CoSoVatChat" },
    // trangThietBiId: { type: mongoose.Types.ObjectId, ref: "TrangThietBi" },

    danhSachXetNghiem: [XetNghiemItemSchema],

    trangThai: {
      type: String,
      enum: ["cho_ket_qua", "dang_thuc_hien", "hoan_thanh", "huy"],
      default: "cho_ket_qua",
    },
  },
  { timestamps: true, collection: "phieu_xet_nghiem" }
);

export default mongoose.model("PhieuXetNghiem", PhieuXetNghiemSchema);
