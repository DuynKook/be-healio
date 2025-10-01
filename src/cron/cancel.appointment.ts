import cron from "node-cron";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import MedicalExamination from "models/MedicalExaminations";

dayjs.extend(utc);

const cancelUnpaidAppointments = () => {
  // Chạy mỗi phút
  cron.schedule("* * * * *", async () => {
    console.log("[Cron] Tick at", new Date().toISOString());
    const now = dayjs().utc().toDate();

    try {
      /** 1. Hủy nếu không thanh toán đủ 30% trước deadline cọc */
      const unpaidDepositsAll = await MedicalExamination.find({
        status: "pending",
        paymentStatus: "pending",
        depositType: "partial",
        paymentDeadline: { $lte: now }, // đảm bảo schema có field này
      });

      const unpaidDeposits = unpaidDepositsAll.filter(
        (a) => a.amountPaid < a.discountedPrice * 0.3
      );

      for (const appointment of unpaidDeposits) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "pending";
        appointment.cancelledBy = "system";
        appointment.cancelReason = "Quá hạn thanh toán cọc 30%";
        await appointment.save();
      }
      if (unpaidDeposits.length > 0) {
        console.log(`Đã hủy ${unpaidDeposits.length} phiếu do không cọc 30%`);
      }

      /** 2. Hủy nếu đã cọc 30% nhưng không thanh toán phần còn lại trước deadline */
      const partialPaidAll = await MedicalExamination.find({
        status: "pending",
        paymentStatus: "partial",
        depositType: "partial",
        remainingPaymentDeadline: { $lte: now },
      });

      const partialPaidAppointments = partialPaidAll.filter(
        (a) =>
          a.amountPaid >= a.discountedPrice * 0.3 &&
          a.amountPaid < a.discountedPrice
      );

      for (const appointment of partialPaidAppointments) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "partial";
        appointment.cancelledBy = "system";
        appointment.cancelReason =
          "Không thanh toán phần còn lại trước deadline - giữ lại cọc 30%";
        await appointment.save();
      }
      if (partialPaidAppointments.length > 0) {
        console.log(
          `Đã hủy ${partialPaidAppointments.length} phiếu do thiếu phần còn lại`
        );
      }

      /** 3. Hủy nếu FULL nhưng không trả đủ và quá hạn */
      const unpaidFullAll = await MedicalExamination.find({
        status: "pending",
        paymentStatus: "pending",
        depositType: "full",
        paymentDeadline: { $lte: now }, // cần có field này trong schema
      });

      const unpaidFull = unpaidFullAll.filter((a) => a.amountPaid < a.price);

      for (const appointment of unpaidFull) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "pending"; // dùng lại "pending" thay vì "unpaid"
        appointment.cancelledBy = "system";
        appointment.cancelReason = "Quá hạn thanh toán toàn bộ phí";
        await appointment.save();
      }
      if (unpaidFull.length > 0) {
        console.log(`Đã hủy ${unpaidFull.length} phiếu do không trả full phí`);
      }
    } catch (error) {
      console.error("Lỗi cron job hủy phiếu khám:", error);
    }
  });
};

export { cancelUnpaidAppointments };
