import mongoose from "mongoose";

const ImagingDiagnosticFormSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },

    orderDate: { type: Date, default: Date.now },
    sequenceNumber: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending", // chưa thanh toán
        "partial", // thanh toán 1 phần (cọc)
        "paid", // đã thanh toán
        "refunded", // hoàn tiền
        "failed", // thất bại
        "cancelled", // hủy
        "unpaid", // nợ
      ],
      default: "pending",
    },

    equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment" }, // máy chụp, máy siêu âm...
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: "Facility" }, // phòng thực hiện
  },
  {
    timestamps: true,
    collection: "imaging_diagnostic_forms",
  }
);

ImagingDiagnosticFormSchema.virtual("imagingItems", {
  ref: "ImagingDiagnosticItem",
  localField: "_id",
  foreignField: "imagingFormId",
});

export default mongoose.model(
  "ImagingDiagnosticForm",
  ImagingDiagnosticFormSchema
);
