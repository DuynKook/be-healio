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

    status: {
      type: String,
      enum: ["available", "booked"],
      default: "available",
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

workSlotSchema.index({ workScheduleId: 1, timeSlotId: 1 }, { unique: true });

export default mongoose.model("WorkSlot", workSlotSchema);
