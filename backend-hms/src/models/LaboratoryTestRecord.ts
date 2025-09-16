import mongoose from "mongoose";

const LaboratoryTestRecordSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },

    sequenceNumber: { type: Number, required: true }, // số thứ tự trong hồ sơ

    orderDate: { type: Date, default: Date.now },
    sampleCollectionDate: { type: Date }, // ngày lấy mẫu
    resultDate: { type: Date }, // ngày có kết quả

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending", // chưa thanh toán
        "partial",
        "paid", // đã thanh toán
        "refunded", // hoàn tiền
        "cancelled", // hủy
        "refunded",
      ],
      default: "pending",
    },

    equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment" }, // máy xét nghiệm
    facilityId: { type: mongoose.Schema.Types.ObjectId, ref: "Facility" }, // phòng xét nghiệm
  },
  { timestamps: true, collection: "laboratory_test_records" }
);

LaboratoryTestRecordSchema.virtual("testItems", {
  ref: "LaboratoryTestItem",
  localField: "_id",
  foreignField: "laboratoryTestRecordId",
});

export default mongoose.model(
  "LaboratoryTestRecord",
  LaboratoryTestRecordSchema
);
