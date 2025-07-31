// models/PhieuChanDoanHinhAnh.js
import mongoose from "mongoose";

const PhieuChanDoanHinhAnhSchema = new mongoose.Schema({
  medicalExaminationId: { type: mongoose.Types.ObjectId, ref: "MedicalExamination", required: true },
  benhNhanId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  bacSiChiDinhId: { type: mongoose.Types.ObjectId, ref: "User", required: true },

  danhSachChiDinh: [
    {
      danhMucChanDoanHinhAnhId: { type: mongoose.Types.ObjectId, ref: "DanhMucChanDoanHinhAnh", required: true },
      hinhAnh: [String],
      ketLuan: String,
      chanDoan: String,
      ngayThucHien: Date,
      trangThai: {
        type: String,
        enum: ["cho_ket_qua", "hoan_thanh", "huy"],
        default: "cho_ket_qua"
      }
    }
  ],

  ngayChiDinh: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: "phieu_chan_doan_hinh_anh",
});

export default mongoose.model("PhieuChanDoanHinhAnh", PhieuChanDoanHinhAnhSchema);
