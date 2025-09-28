import mongoose from "mongoose";

const PrescriptionSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // bác sĩ kê đơn
      required: true,
    },

    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "PrescriptionItem" }],
    notes: String,

    status: {
      type: String,
      enum: [
        "waiting_for_dispense",
        "dispensed",
        "cancelled",
        "out_of_stock",
      ],
      default: "waiting_for_dispense",
    },

    dispensedAt: Date,
    dispensedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // dược sĩ phát thuốc

    // Thanh toán
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "insurance", "transfer"],
    },
    // insurancepaidAmount: { type: Number, default: 0 },
    // patientpaidAmount: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "prescriptions" }
);
PrescriptionSchema.virtual("medicalExamination", {
  ref: "MedicalExamination",
  localField: "_id", // Prescription._id
  foreignField: "prescriptionId", // MedicalExamination.prescriptionId
  justOne: true,
});

PrescriptionSchema.set("toObject", { virtuals: true });
PrescriptionSchema.set("toJSON", { virtuals: true });
const Prescription = mongoose.model("Prescription", PrescriptionSchema);
export default Prescription;
