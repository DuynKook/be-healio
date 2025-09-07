import mongoose from "mongoose";

const PrescriptionSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // bác sĩ kê đơn
      required: true,
    },

    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "PrescriptionItem" }],
    notes: String,

    status: {
      type: String,
      enum: ["NEW", "WAITING_FOR_DISPENSE", "DISPENSED", "CANCELLED", "OUT_OF_STOCK", "PARTIALLY_DISPENSED"],
      default: "NEW",
    },

    dispensedAt: Date,
    dispensedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // dược sĩ phát thuốc
    totalPrice: { type: Number, default: 0 },

    // Thanh toán
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PAID", "PARTIALLY_PAID"],
      default: "UNPAID",
    },
    paymentMethod: {
      type: String,
      enum: ["CASH", "CARD", "INSURANCE", "TRANSFER"],
    },
    insurancePaidAmount: { type: Number, default: 0 },
    patientPaidAmount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "prescriptions" }
);

const Prescription = mongoose.model("Prescription", PrescriptionSchema);
export default Prescription;
