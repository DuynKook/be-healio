import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema(
  {
    lichhen_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination", // hoặc Appointment
      required: true,
    },
    nguoigui_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users", // có thể là bác sĩ hoặc bệnh nhân
      required: true,
    },
    role: {
      type: String,
      enum: ["BacSi", "KhachHang"],
      required: true,
    },
    noidung: {
      type: String,
      required: false, // nếu là text hoặc tên file
    },
    file_url: {
      type: String,
      required: false, // link file/ảnh nếu có
    },
    loaitinnhan: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
    },
    thoigian: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("ChatMessage", ChatMessageSchema);
