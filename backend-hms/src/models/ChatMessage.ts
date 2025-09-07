import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema(
  {
    appointment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination", // or Appointment
      required: true,
    },
    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users", // can be doctor or patient
      required: true,
    },
    role: {
      type: String,
      enum: ["Doctor", "Patient"],
      required: true,
    },
    content: {
      type: String,
      required: false, // if text or file name
    },
    file_url: {
      type: String,
      required: false, // file/image link if any
    },
    message_type: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true, collection: "chat_messages" }
);

export default mongoose.model("ChatMessage", ChatMessageSchema);
