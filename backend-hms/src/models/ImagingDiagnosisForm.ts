// models/ImagingDiagnosisForm.js
import mongoose from "mongoose";

const ImagingDiagnosisFormSchema = new mongoose.Schema(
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

    imagingOrderList: [
      {
        imagingCategoryId: {
          type: mongoose.Types.ObjectId,
          ref: "ImagingDiagnosisCategory",
          required: true,
        },
        images: [String],

        // mô tả chi tiết kết quả quan sát (findings)
        result: String,

        // kết luận cuối cùng (impression)
        conclusion: String,

        // chẩn đoán lâm sàng ban đầu (optional)
        clinicalDiagnosis: String,

        //thông tin nhập kết quả
        resultEnteredBy: {
          type: mongoose.Types.ObjectId,
          ref: "User", // có thể là kỹ thuật viên hoặc bác sĩ
        },
        //ngày nhập kết quả
        performedAt: Date,
      },
    ],

    orderDate: { type: Date, default: Date.now },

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

    device: { type: mongoose.Types.ObjectId, ref: "Device" },
    room: { type: mongoose.Types.ObjectId, ref: "Facility" },
  },
  {
    timestamps: true,
    collection: "imaging_diagnosis_forms",
  }
);

export default mongoose.model(
  "ImagingDiagnosisForm",
  ImagingDiagnosisFormSchema
);
