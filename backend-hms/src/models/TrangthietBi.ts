import mongoose from "mongoose";

const TrangThietBiSchema = new mongoose.Schema(
  {
    ten: { type: String, required: true },
    maThietBi: { type: String, unique: true }, 
    loai: { type: String }, 
    moTa: { type: String },
    trangThai: { 
      type: String, 
      enum: ["SAN_SANG", "DANG_SU_DUNG", "BAO_TRI", "HU_HONG"], 
      default: "SAN_SANG" 
    },
    coSoVatChat: { type: mongoose.Schema.Types.ObjectId, ref: "CoSoVatChat" },
    ngayMua: { type: Date }, 
    hanBaoHanh: { type: Date },
    lanBaoTriGanNhat: { type: Date }, 
  },
  { timestamps: true }
);

const TrangThietBi = mongoose.model("TrangThietBi", TrangThietBiSchema);
export default TrangThietBi;
