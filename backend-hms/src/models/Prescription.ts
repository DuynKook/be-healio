import mongoose from "mongoose";

const PrescriptionSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: "PrescriptionItem" }],
    notes: String,
    totalPrice: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Prescription = mongoose.model("Prescription", PrescriptionSchema);
export default Prescription;
