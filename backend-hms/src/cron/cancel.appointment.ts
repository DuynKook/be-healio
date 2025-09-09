import cron from "node-cron";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import MedicalExamination from "models/MedicalExaminations";

dayjs.extend(utc);

const cancelunpaidAppointments = () => {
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
        paymentDeadline: { $lte: now },
      });

      const unpaidDeposits = unpaidDepositsAll.filter(
        (a) => a.amountpaid < a.giaKhamSauGiamBHYT * 0.3
      );

      for (const appointment of unpaidDeposits) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "pending";
        appointment.cancelledBy = "system";
        appointment.cancelReason = "Quá hạn thanh toán cọc 30%";
        await appointment.save();
      }
      if (unpaidDeposits.length > 0)
        console.log(`Đã hủy ${unpaidDeposits.length} phiếu do không cọc 30%`);

      /** 2. Hủy nếu đã cọc 30% nhưng không thanh toán phần còn lại trước 12h */
      const partialpaidAll = await MedicalExamination.find({
        status: "pending",
        paymentStatus: "partial",
        depositType: "partial",
        remainingPaymentDeadline: { $lte: now },
      });

      const partialpaidAppointments = partialpaidAll.filter(
        (a) =>
          a.amountpaid >= a.giaKhamSauGiamBHYT * 0.3 &&
          a.amountpaid < a.giaKhamSauGiamBHYT
      );

      for (const appointment of partialpaidAppointments) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "partial";
        appointment.cancelledBy = "system";
        appointment.cancelReason =
          "Không thanh toán phần còn lại trước 12h so với giờ khám - giữ lại cọc 30%";
        await appointment.save();
      }
      if (partialpaidAppointments.length > 0)
        console.log(
          `Đã hủy ${partialpaidAppointments.length} phiếu do thiếu phần còn lại`
        );

      /** 3. Hủy nếu FULL nhưng không trả đủ và quá hạn */
      const unpaidFullAll = await MedicalExamination.find({
        status: "pending",
        paymentStatus: "pending",
        depositType: "FULL",
        paymentDeadline: { $lte: now },
      });

      const unpaidFull = unpaidFullAll.filter((a) => a.amountpaid < a.price);

      for (const appointment of unpaidFull) {
        appointment.status = "cancelled";
        appointment.paymentStatus = "unpaid";
        appointment.cancelledBy = "system";
        appointment.cancelReason = "Quá hạn thanh toán toàn bộ phí";
        await appointment.save();
      }
      if (unpaidFull.length > 0)
        console.log(`Đã hủy ${unpaidFull.length} phiếu do không trả full phí`);
    } catch (error) {
      console.error("Lỗi cron job hủy phiếu khám:", error);
    }
  });
};

export { cancelunpaidAppointments };
