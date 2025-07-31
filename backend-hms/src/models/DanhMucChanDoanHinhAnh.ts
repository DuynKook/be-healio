import mongoose from "mongoose";

const DanhMucChanDoanHinhAnhSchema = new mongoose.Schema({
  ten: { type: String, required: true },      // X-quang ngực, CT não...
  phuongThuc: { type: String, required: true }, // X-ray, CT, MRI...
  viTriCoThe: { type: String, required: true }, // Ngực, Bụng...
}, {
  timestamps: true,
  collection: "danh_muc_chan_doan_hinh_anh",
});

export default mongoose.model("DanhMucChanDoanHinhAnh", DanhMucChanDoanHinhAnhSchema);
