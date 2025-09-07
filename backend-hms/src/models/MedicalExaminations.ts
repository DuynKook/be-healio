import mongoose from "mongoose";

const MedicalExaminationSchema = new mongoose.Schema(
  {
    /** ================== THÔNG TIN LIÊN KẾT ================== */
    patientId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    patientProfileId: {
      type: mongoose.Types.ObjectId,
      ref: "PatientProfile",
      required: false,
    },
    doctorId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    departmentId: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalSpecialty",
      required: true,
    },

    /** ================== LỊCH KHÁM ================== */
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
      default: null,
    },

    /** ================== THÔNG TIN KHÁM ================== */
    reasonForVisit: {
      type: String,
      required: true,
    },
    passMedicalHistory: {
      type: String,
      required: false,
    },
    vitalSigns: {
      heartRate: { type: Number, default: null },
      bloodPressure: { type: String, default: "" },
      temperature: { type: Number, default: null },
      respiratoryRate: { type: Number, default: null },
      weight: { type: Number, default: null },
      height: { type: Number, default: null },
      drugAllergy: { type: String, default: "" },
    },

    /** ================== KẾT QUẢ - HỒ SƠ ================== */
    diagnosis: { type: String }, // chẩn đoán
    conclusion: { type: String }, // kết luận
    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prescription",
    },
    phieuXetNghiemIds: [
      { type: mongoose.Types.ObjectId, ref: "LaboratoryTestRecord" },
    ],
    phieuChanDoanHinhAnhIds: [
      { type: mongoose.Types.ObjectId, ref: "ImagingDiagnosticForm" },
    ],

    /** ================== THANH TOÁN ================== */
    price: { type: Number, default: 0 },
    giaKhamSauGiamBHYT: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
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
    depositType: {
      type: String,
      enum: ["FULL", "PARTIAL"],
      default: "PARTIAL",
    },
    paymentDeadline: { type: Date, default: null },
    remainingPaymentDeadline: { type: Date, default: null },

    /** ================== TRẠNG THÁI KHÁM ================== */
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

    /** ================== TÁI KHÁM ================== */
    isFollowUp: { type: Boolean, default: false },
    followUpFor: {
      type: mongoose.Types.ObjectId,
      ref: "MedicalExamination",
      default: null,
    },
    followUpNote: { type: String, default: "" },
    nextFollowUpDate: { type: Date, default: null },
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
