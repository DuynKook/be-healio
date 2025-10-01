import mongoose from "mongoose";

const ImagingDiagnosticFormSchema = new mongoose.Schema(
  {
    orderDate: { type: Date, default: Date.now },
    sequenceNumber: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid", "refunded", "cancelled"],
      default: "pending",
    },
    equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: "MedicalEquipment" },
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: "Facility" },
  },
  { timestamps: true, collection: "imaging_diagnostic_forms" }
);

ImagingDiagnosticFormSchema.virtual("medicalExamination", {
  ref: "MedicalExamination",
  localField: "_id",
  foreignField: "imagingOrders",
  justOne: true,
});

ImagingDiagnosticFormSchema.virtual("imagingItems", {
  ref: "ImagingDiagnosticItem",
  localField: "_id",
  foreignField: "imagingFormId",
});

export default mongoose.model(
  "ImagingDiagnosticForm",
  ImagingDiagnosticFormSchema
);
