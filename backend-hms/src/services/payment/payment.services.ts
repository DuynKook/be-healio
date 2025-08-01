import Payment from "models/Payments";
import { vnpayConfig } from "config/payment.config";
import crypto from "crypto";
import qs from "qs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);
import MedicalExamination from "models/MedicalExaminations";

const createPayment = async (paymentData: any) => {
  const { maLichKham, method, amount, status, payDate, gatewayResponse } =
    paymentData;

  // Kiểm tra lịch khám có tồn tại không
  const appointment = await MedicalExamination.findById(maLichKham);
  if (!appointment) {
    throw new Error("Không tìm thấy lịch khám tương ứng.");
  }

  // // Tính số thứ tự (lấy số lớn nhất trong ngày & bác sĩ)
  // const currentMax = await MedicalExamination.findOne({
  //   scheduledDate: appointment.scheduledDate,
  //   scheduledTimeSlot: appointment.scheduledTimeSlot,
  //   doctorId: appointment.doctorId,
  //   queueNumber: { $ne: null },
  // })
  //   .sort({ queueNumber: -1 })
  //   .select("queueNumber");

  // const newQueueNumber = (currentMax?.queueNumber || 0) + 1;

  // appointment.queueNumber = newQueueNumber;
  appointment.paymentStatus = "paid";
  appointment.paymentMethod = method.toLowerCase(); // VNPAY → "vnpay"
  await appointment.save();

  const newPayment = new Payment({
    maLichKham,
    method,
    amount,
    status: status || "SUCCESS",
    payDate: payDate || new Date().toISOString(),
    gatewayResponse: gatewayResponse || {},
  });

  try {
    await newPayment.save();
  } catch (error) {
    console.error("Lỗi khi save Payment:", error);
    throw error;
  }

  return newPayment;
};

const createVnPayUrl = async ({
  maLichKham,
  amount,
  tenNguoiDung,
  ipAddr = "127.0.0.1",
}: {
  maLichKham: string;
  amount: number;
  tenNguoiDung: string;
  ipAddr?: string;
}) => {
  const now = dayjs().tz("Asia/Ho_Chi_Minh");
  const vnp_CreateDate = now.format("YYYYMMDDHHmmss");
  const expireDate = now.add(1, "minutes");
  const vnp_ExpireDate = expireDate.format("YYYYMMDDHHmmss");
  await MedicalExamination.findByIdAndUpdate(maLichKham, {
    paymentDeadline: expireDate.toDate(),
    paymentStatus: "pending",
  });
  const inputData: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: vnpayConfig.vnp_TmnCode,
    vnp_Amount: (amount * 100).toString(),
    vnp_CurrCode: "VND",
    vnp_TxnRef: maLichKham,
    vnp_OrderInfo: `Thanh toán lịch khám ${maLichKham} của ${tenNguoiDung}`,
    vnp_OrderType: "billpayment",
    vnp_Locale: "vn",
    vnp_ReturnUrl: vnpayConfig.vnp_ReturnUrl,
    vnp_IpAddr: ipAddr,
    vnp_CreateDate,
    vnp_ExpireDate,
    vnp_BankCode: "NCB",
  };

  // 1. Sort và build hashData theo chuẩn URLSearchParams
  const sortedParams = new URLSearchParams();
  Object.keys(inputData)
    .sort()
    .forEach((key) => {
      sortedParams.append(key, inputData[key]);
    });

  const hashData = sortedParams.toString(); // không cần encode thủ công

  // 2. Tạo secure hash
  const secureHash = crypto
    .createHmac("sha512", vnpayConfig.vnp_HashSecret)
    .update(Buffer.from(hashData, "utf-8"))
    .digest("hex");

  // 3. Append secure hash vào URL
  const paymentUrl = `${
    vnpayConfig.vnp_Url
  }?${sortedParams.toString()}&vnp_SecureHash=${secureHash}`;

  return {
    status: true,
    paymentUrl,
  };
};

const checkPaymentExist = async (maLichKham: string) => {
  // Tìm payment
  const payment = await Payment.findOne({ maLichKham });

  // Tìm thông tin phiếu khám liên quan
  const appointment = await MedicalExamination.findById(maLichKham)
    .populate("doctorId", "fullName position")
    .populate("departmentId", "name")
    .lean();

  return {
    exists: !!payment,
    appointment, // có thể null nếu không tìm thấy
  };
};

export { createPayment, createVnPayUrl, checkPaymentExist };
