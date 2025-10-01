import mongoose from "mongoose";

const LaboratoryTestRecordSchema = new mongoose.Schema(
  {
    sequenceNumber: { type: Number, required: true }, // số thứ tự trong hồ sơ
    orderDate: { type: Date, default: Date.now },
    sampleCollectionDate: { type: Date },
    resultDate: { type: Date },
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
  { timestamps: true, collection: "laboratory_test_records" }
);

LaboratoryTestRecordSchema.virtual("medicalExamination", {
  ref: "MedicalExamination",
  localField: "_id",
  foreignField: "labTestOrders",
  justOne: true,
});

LaboratoryTestRecordSchema.virtual("testItems", {
  ref: "LaboratoryTestItem",
  localField: "_id",
  foreignField: "laboratoryTestRecordId",
});

export default mongoose.model(
  "LaboratoryTestRecord",
  LaboratoryTestRecordSchema
);
