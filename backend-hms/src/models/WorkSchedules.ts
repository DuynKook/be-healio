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
  },
  {
    timestamps: true,
    collection: "work_schedules",
  }
);

// Virtual populate để FE có thể lấy slots trực tiếp (không bắt buộc)
workScheduleSchema.virtual("slots", {
  ref: "WorkSlot",
  localField: "_id",
  foreignField: "workScheduleId",
});

// Đảm bảo mỗi bác sĩ chỉ có 1 lịch/ngày
// workScheduleSchema.index({ doctorId: 1, date: 1 }, { unique: true });

export default mongoose.model("WorkSchedule", workScheduleSchema);
