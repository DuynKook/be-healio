import mongoose from "mongoose";

const workSlotSchema = new mongoose.Schema(
  {
    workScheduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkSchedule",
      required: true,
    },

    timeSlotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TimeSlot",
      required: true,
    },

    shiftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "BOOKED", "UNAVAILABLE"],
      default: "AVAILABLE",
    },

    examinationType: {
      type: String,
      enum: ["online", "offline"],
      required: true,
    },

    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Facility",
      required: function () {
        return this.examinationType === "offline";
      },
    },

    examinationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalExamination",
    },
  },
  {
    timestamps: true,
    collection: "work_slots",
  }
);

// // Đảm bảo 1 khung giờ chỉ được gán 1 lần cho 1 lịch bác sĩ
// workSlotSchema.index(
//   { workScheduleId: 1, timeSlotId: 1 },
//   { unique: true, sparse: true }
// );

export default mongoose.model("WorkSlot", workSlotSchema);
