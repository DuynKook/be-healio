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
    shiftId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "work_schedules",
  }
);

workScheduleSchema.index(
  { doctorId: 1, date: 1, shiftId: 1 },
  { unique: true }
);

workScheduleSchema.virtual("slots", {
  ref: "WorkSlot",
  localField: "_id",
  foreignField: "workScheduleId",
});

export default mongoose.model("WorkSchedule", workScheduleSchema);
