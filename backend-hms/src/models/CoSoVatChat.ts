import mongoose from "mongoose";

const CoSoVatChatSchema = new mongoose.Schema(
  {
    ten: { type: String, required: true }, 
    loai: { 
      type: String, 
      enum: ["PHONG_KHAM", "PHONG_XET_NGHIEM", "PHONG_MO", "GIUONG_BENH", "KHAC"], 
      required: true 
    },
    viTri: { type: String }, 
    moTa: { type: String }, 
    trangThai: { 
      type: String, 
      enum: ["DANG_HOAT_DONG", "BAO_TRI", "NGUNG_HOAT_DONG"], 
      default: "DANG_HOAT_DONG" 
    }, 
  },
  { timestamps: true }
);

const CoSoVatChat = mongoose.model("CoSoVatChat", CoSoVatChatSchema);
export default CoSoVatChat;
