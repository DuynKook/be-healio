import mongoose from "mongoose";

const MedicalExaminationSchema = new mongoose.Schema(
  {
    // Bệnh nhân & bác sĩ
    patientId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    patientProfileId: { type: mongoose.Types.ObjectId, ref: "PatientProfile" },
    doctorId: { type: mongoose.Types.ObjectId, ref: "User" },
    departmentId: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalSpecialty",
      required: true,
    },

    // Thông tin lịch hẹn
    timeSlotId: { type: mongoose.Types.ObjectId, ref: "TimeSlot" },
    scheduledDate: { type: Date, required: true },
    scheduledTimeSlot: { type: String, required: true },
    consultationType: { type: String, enum: ["online", "offline"] },
    queueNumber: { type: Number, default: null },

    // Lý do và tiền sử
    reasonForVisit: { type: String, required: true },
    pastMedicalHistory: { type: String },

    // Sinh hiệu
    vitalSigns: {
      heartRate: Number,
      bloodPressure: String,
      temperature: Number,
      respiratoryRate: Number,
      weight: Number,
      height: Number,
      drugAllergy: String,
    },

    // Kết quả & đơn thuốc
    diagnosis: { type: String },
    conclusion: { type: String },
    doctorInstructions: { type: String },
    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prescription",
    },

    // Thông tin chi phí
    price: { type: Number, default: 0 }, // giá gốc
    discountedPrice: { type: Number, default: 0 }, // sau BHYT/giảm giá
    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "partial",
        "paid",
        "refunded",
        "cancelled", 
        "refunded",
      ],
      default: "pending",
    },
    depositAmount: { type: Number, default: 0 }, // tiền cọc
    remainingAmount: { type: Number, default: 0 }, // còn lại phải trả
    amountPaid: { type: Number, default: 0 },

    paymentMethod: { type: String, default: null },
    depositType: {
      type: String,
      enum: ["full", "partial"],
      default: "partial",
    },
    remainingPaymentDeadline: { type: Date, default: null },

    // Trạng thái khám
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },

    cancelledBy: {
      type: String,
      enum: ["system", "user", null],
      default: null,
    },
    cancelReason: { type: String, default: "" },

    // Tái khám
    isFollowUp: { type: Boolean, default: false },
    followUpFor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination",
    },
    followUpNote: { type: String },
    nextFollowUpDate: { type: Date },
  },
  {
    timestamps: true,
    collection: "medical_examinations",
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

MedicalExaminationSchema.virtual("phieuXetNghiemIds", {
  ref: "LaboratoryTestRecord",
  localField: "_id",
  foreignField: "medicalExaminationId",
});

MedicalExaminationSchema.virtual("phieuChanDoanHinhAnhIds", {
  ref: "ImagingDiagnosticForm",
  localField: "_id",
  foreignField: "medicalExaminationId",
});

const MedicalExamination = mongoose.model(
  "MedicalExamination",
  MedicalExaminationSchema
);
export default MedicalExamination;
