import cron from "node-cron";
import MedicalExamination from "models/MedicalExaminations";
import WorkSchedule from "models/WorkSchedules";
import WorkSlot from "models/WorkSlot";
import type { InferSchemaType } from "mongoose";

type WorkSlotType = InferSchemaType<typeof WorkSlot.schema>;

const updateWorkScheduleStatus = () => {
  cron.schedule("*/2 * * * *", async () => {
    console.log(
      "[Cron] Cập nhật trạng thái WorkSlot lúc",
      new Date().toISOString()
    );

    try {
      const workSchedules = await WorkSchedule.find();

      for (const schedule of workSchedules) {
        const slots = await WorkSlot.find({ workScheduleId: schedule._id });

        for (const slot of slots) {
          let newStatus: WorkSlotType["status"] = "available";

          if (slot.examinationId) {
            const exam = await MedicalExamination.findById(slot.examinationId);

            if (exam && exam.status !== "cancelled") {
              newStatus = "booked";
            }
          }

          if (slot.status !== newStatus) {
            slot.status = newStatus;
            await slot.save();
            console.log(`[Cron] Updated WorkSlot ${slot._id} => ${newStatus}`);
          }
        }
      }
    } catch (err) {
      console.error("Lỗi cron cập nhật WorkSlot:", err);
    }
  });
};

export { updateWorkScheduleStatus };
