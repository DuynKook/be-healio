import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },

    txnRef: {
      type: String,
      required: true,
      unique: true,
    },

    method: {
      type: String,
      enum: ["vnpay", "momo", "qrcode", "cash"],
      required: true,
      // uppercase: true, // luôn lưu dạng in hoa
    },

    amount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
    },

    payDate: { type: Date },

    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { collection: "payments", timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
