import mongoose from "mongoose";

const ImagingDiagnosticItemSchema = new mongoose.Schema(
  {
    imagingFormId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImagingDiagnosticForm",
      required: true,
    },
    imagingCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImagingDiagnosticCategory",
      required: true,
    },

    images: [String], // danh sách ảnh lưu trữ

    attachments: [String], //file tài liệu
    
    // mô tả chi tiết kết quả
    result: { type: String },

    // kết luận cuối cùng
    conclusion: { type: String },

    // chẩn đoán lâm sàng ban đầu (nếu có)
    clinicalDiagnosis: { type: String },

    // người nhập kết quả
    resultEnteredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // ngày thực hiện
    performedAt: { type: Date },
  },
  { timestamps: true, collection: "imaging_diagnostic_items" }
);

export default mongoose.model(
  "ImagingDiagnosticItem",
  ImagingDiagnosticItemSchema
);
