import mongoose from "mongoose";

const LaboratoryTestItemSchema = new mongoose.Schema(
  {
    laboratoryTestRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LaboratoryTestRecord",
      required: true,
    },
    laboratoryTestCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LabTestCategory",
      required: true,
    },
    attachments: [String], //file tài liệu
    result: { type: String },
    note: { type: String },

    resultEnteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // kỹ thuật viên nhập kết quả
    },
    resultEntryDate: { type: Date },
  },
  { timestamps: true, collection: "laboratory_test_items" }
);

export default mongoose.model("LaboratoryTestItem", LaboratoryTestItemSchema);
