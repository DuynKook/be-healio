import cron from "node-cron";
import MedicalExamination from "models/MedicalExaminations";

const cancelUnpaidAppointments = () => {
  // Chạy mỗi phút (test); production có thể đổi */5 * * * *
  cron.schedule("* * * * *", async () => {
    const now = new Date();

    try {
      const expiredAppointments = await MedicalExamination.find({
        status: "pending",
        paymentStatus: { $in: ["unpaid", "pending"] }, // cho cả 2 trạng thái
        paymentDeadline: { $lte: now },
      });

      for (const appointment of expiredAppointments) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "unpaid";
        appointment.cancelledBy = "system";
        appointment.cancelReason = "Hết thời gian thanh toán";
        await appointment.save();

        console.log(`Hủy phiếu khám ${appointment._id} do quá hạn thanh toán`);
      }
    } catch (error) {
      console.error("Lỗi cron job hủy phiếu khám:", error);
    }
  });
};

export { cancelUnpaidAppointments };
