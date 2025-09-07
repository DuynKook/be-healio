import mongoose from "mongoose";

const workScheduleSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    slots: [
      {
        timeSlotId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "TimeSlot",
          required: true,
        },
        shiftId: { type: mongoose.Schema.Types.ObjectId, ref: "Shift" },
        status: {
          type: String,
          enum: ["available", "booked", "unavailable"],
          default: "available",
        },
        examinationType: {
          type: String,
          enum: ["ONLINE", "OFFLINE"],
          required: true,
        },
        roomId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Facility",
          required: function () {
            return this.examinationType === "OFFLINE";
          },
        },
        examinationIds: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicalExamination",
          },
        ],
      },
    ],
  },
  {
    timestamps: true,
    collection: "work_schedules",
  }
);

workScheduleSchema.index(
  { doctorId: 1, date: 1, "slots.timeSlotId": 1 },
  { unique: true, sparse: true }
);

const WorkSchedule = mongoose.model("WorkSchedule", workScheduleSchema);
export default WorkSchedule;
