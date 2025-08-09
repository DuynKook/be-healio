import mongoose from "mongoose";

const MedicalExaminationSchema = new mongoose.Schema(
  {
    // Tham chiếu hồ sơ sức khỏe bệnh nhân
    patientProfileId: {
      type: mongoose.Types.ObjectId,
      ref: "PatientProfile",
      required: false,
    },

    // Tham chiếu đến bệnh nhân (giúp truy nhanh, tránh phải populate 2 lớp)
    patientId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Bác sĩ khám
    doctorId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },

    departmentId: {
      type: mongoose.Types.ObjectId,
      ref: "Department",
      required: true,
    },

    // Triệu chứng, lý do đến khám
    reasonForVisit: {
      type: String,
      required: true,
    },

    // Tiền sử bệnh (đợt khám này khai báo lại)
    passMedicalHistory: {
      type: String,
      required: false,
    },

    // Chẩn đoán của bác sĩ
    diagnosis: {
      type: String,
    },

    // Kết luận khám
    conclusion: {
      type: String,
    },

    // Phiếu kê đơn thuốc
    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prescription",
    },

    // Trạng thái khám
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
    },

    // Trạng thái thanh toán
    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid", "refunded", "failed", "cancelled", "unpaid"],
      default: "pending",
    },
    // Phương thức thanh toán (nếu có)
    paymentMethod: {
      type: String,
      enum: ["cod", "momo", "banking", "vnpay", null],
      default: null,
    },

    // Giá khám bệnh
    price: {
      type: Number,
      default: 0,
    },

    //Giá khám sau giảm BHYT
    giaKhamSauGiamBHYT: {
      type: Number,
      default: 0,
    },
    // Số tiền đã thanh toán (VNĐ)
    amountPaid: {
      type: Number,
      default: 0,
    },
    paymentDeadline: {
      type: Date,
      default: null, // sẽ set khi tạo URL thanh toán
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

    // Liên kết phiếu xét nghiệm và chẩn đoán hình ảnh
    phieuXetNghiemIds: [
      { type: mongoose.Types.ObjectId, ref: "PhieuXetNghiem" },
    ],
    phieuChanDoanHinhAnhIds: [
      { type: mongoose.Types.ObjectId, ref: "PhieuChanDoanHinhAnh" },
    ],

    // === Thêm các trường mới (Vital signs & dị ứng) ===
    vitalSigns: {
      heartRate: { type: Number, default: null }, // Nhịp tim
      bloodPressure: { type: String, default: "" }, // Huyết áp (vd: 120/80 mmHg)
      temperature: { type: Number, default: null }, // Nhiệt độ (°C)
      respiratoryRate: { type: Number, default: null }, // Nhịp thở
      weight: { type: Number, default: null }, // Cân nặng (kg)
      height: { type: Number, default: null }, // Chiều cao (cm)
      drugAllergy: { type: String, default: "" }, // Dị ứng thuốc
    },

    // === Các trường phục vụ tái khám ===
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
