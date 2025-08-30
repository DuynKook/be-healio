// models/LaboratoryTestRecord.js
import mongoose from "mongoose";

const LaboratoryTestItemSchema = new mongoose.Schema(
  {
    laboratoryTestCategoryId: {
      type: mongoose.Types.ObjectId,
      ref: "LabTestCategory",
      required: true,
    },

    name: { type: String, required: true },
    group: { type: String },
    unit: { type: String },
    referenceValue: { type: String },

    result: { type: String },
    previousResult: { type: String },
    note: { type: String },

    resultEnteredBy: { type: mongoose.Types.ObjectId, ref: "User" },
    resultEntryDate: { type: Date },
  },
  { _id: true }
);

const LaboratoryTestRecordSchema = new mongoose.Schema(
  {
    medicalExaminationId: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalExamination",
      required: true,
    },
    patientId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    orderingDoctorId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sequenceNumber: { type: Number, required: true }, // order number

    orderDate: { type: Date, default: Date.now },
    sampleCollectionDate: { type: Date },
    resultDate: { type: Date },

    testItems: [LaboratoryTestItemSchema],

    status: {
      type: String,
      enum: ["pending_result", "in_progress", "completed", "cancelled"],
      default: "pending_result",
    },

    paymentStatus: {
      type: String,
      enum: ["unpaid", "deposit", "paid", "free"],
      default: "unpaid",
    },
    equipment: { type: mongoose.Types.ObjectId, ref: "Equipment" },
    facility: { type: mongoose.Types.ObjectId, ref: "Facility" },
  },
  { timestamps: true, collection: "laboratory_test_records" }
);

export default mongoose.model(
  "LaboratoryTestRecord",
  LaboratoryTestRecordSchema
);
