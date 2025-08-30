import mongoose from "mongoose";

const MedicalExaminationSchema = new mongoose.Schema(
  {
    patientProfileId: {
      type: mongoose.Types.ObjectId,
      ref: "PatientProfile",
      required: false,
    },

    patientId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctorId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },

    departmentId: {
      type: mongoose.Types.ObjectId,
      ref: "Department",
      required: true,
    },

    reasonForVisit: {
      type: String,
      required: true,
    },

    passMedicalHistory: {
      type: String,
      required: false,
    },

    diagnosis: {
      type: String,
    },

    conclusion: {
      type: String,
    },

    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prescription",
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "partial",
        "paid",
        "refunded",
        "failed",
        "cancelled",
        "unpaid",
      ],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["cod", "momo", "banking", "vnpay", null],
      default: null,
    },

    price: {
      type: Number,
      default: 0,
    },

    giaKhamSauGiamBHYT: {
      type: Number,
      default: 0,
    },
    amountPaid: {
      type: Number,
      default: 0,
    },
    paymentDeadline: {
      type: Date,
      default: null,
    },

    depositType: {
      type: String,
      enum: ["FULL", "PARTIAL"],
      default: "PARTIAL",
    },
    remainingPaymentDeadline: {
      type: Date,
      default: null,
    },

    cancelledBy: {
      type: String,
      enum: ["system", "user", null],
      default: null,
    },

    cancelReason: {
      type: String,
      default: "",
    },
    timeSlotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TimeSlot",
    },
    scheduledDate: {
      type: Date,
      required: true,
    },

    scheduledTimeSlot: {
      type: String,
      required: true,
    },

    consultationType: {
      type: String,
      enum: ["ONLINE", "OFFLINE"],
      required: false,
    },

    queueNumber: {
      type: Number,
      required: false,
      default: null,
    },

    phieuXetNghiemIds: [
      { type: mongoose.Types.ObjectId, ref: "LaboratoryTestRecord" },
    ],
    phieuChanDoanHinhAnhIds: [
      { type: mongoose.Types.ObjectId, ref: "ImagingDiagnosisForm" },
    ],

    vitalSigns: {
      heartRate: { type: Number, default: null }, // Nhịp tim
      bloodPressure: { type: String, default: "" }, // Huyết áp (vd: 120/80 mmHg)
      temperature: { type: Number, default: null }, // Nhiệt độ (°C)
      respiratoryRate: { type: Number, default: null }, // Nhịp thở
      weight: { type: Number, default: null }, // Cân nặng (kg)
      height: { type: Number, default: null }, // Chiều cao (cm)
      drugAllergy: { type: String, default: "" }, // Dị ứng thuốc
    },

    isFollowUp: {
      type: Boolean,
      default: false, // true = tái khám
    },
    followUpFor: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalExamination", // tham chiếu đến lần khám gốc
      default: null,
    },
    followUpNote: {
      type: String,
      default: "", // Ghi chú lý do hẹn tái khám
    },
    nextFollowUpDate: {
      type: Date,
      default: null, // Ngày gợi ý tái khám tiếp theo (nếu có)
    },
  },

  {
    timestamps: true,
    collection: "medical_examinations",
  }
);

const MedicalExamination = mongoose.model(
  "MedicalExamination",
  MedicalExaminationSchema
);
export default MedicalExamination;
