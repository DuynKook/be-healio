import cron from "node-cron";
import MedicalExamination from "models/MedicalExaminations";
import WorkSchedule from "models/WorkSchedules";

/**
 * Cron cập nhật trạng thái slot lịch làm việc mỗi 5 phút
 */
const updateWorkScheduleStatus = () => {
  // Chạy mỗi 5 phút
  cron.schedule("* * * * *", async () => {
    console.log(
      "[Cron] Cập nhật trạng thái WorkSchedule lúc",
      new Date().toISOString()
    );

    try {
      const workSchedules = await WorkSchedule.find();

      for (const schedule of workSchedules) {
        let isModified = false;

        for (let i = 0; i < schedule.slots.length; i++) {
          const slot = schedule.slots[i];

          if (!slot.examinationIds || slot.examinationIds.length === 0) {
            // Nếu không có phiếu khám thì set về available
            if (slot.status !== "available") {
              schedule.slots[i].status = "available";
              isModified = true;
            }
            continue;
          }

          // Đếm số phiếu khám có trạng thái KHÁC cancelled
          const activeCount = await MedicalExamination.countDocuments({
            _id: { $in: slot.examinationIds },
            status: { $ne: "cancelled" },
          });

          // Nếu activeCount >= 3 → booked, ngược lại available
          const newStatus = activeCount >= 3 ? "booked" : "available";
          if (slot.status !== newStatus) {
            schedule.slots[i].status = newStatus;
            isModified = true;
          }
        }

        if (isModified) {
          await schedule.save();
          console.log(`[Cron] Updated WorkSchedule ${schedule._id}`);
        }
      }
    } catch (err) {
      console.error("Lỗi cron cập nhật WorkSchedule:", err);
    }
  });
};

export { updateWorkScheduleStatus };
