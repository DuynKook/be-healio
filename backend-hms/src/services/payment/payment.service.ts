import Payment from "models/Payments";
import { vnpayConfig, momoConfig } from "config/payment.config";
import crypto from "crypto";
import qs from "qs";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import axios from "axios";

dayjs.extend(utc);
dayjs.extend(timezone);
import MedicalExamination from "models/MedicalExaminations";

const createPayment = async (paymentData: any) => {
  const {
    maLichKham,
    method,
    amount,
    status,
    payDate,
    gatewayResponse,
    txnRef,
  } = paymentData;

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
  // Cập nhật thông tin thanh toán
  appointment.amountpaid += amount; // cộng dồn nếu nhiều lần thanh toán
  appointment.paymentMethod = method.toLowerCase();

  // Xác định depositType và remainingPaymentDeadline
  if (appointment.amountpaid >= appointment.price) {
    // Đã thanh toán toàn bộ
    appointment.depositType = "FULL";
    appointment.paymentStatus = "paid";
    appointment.remainingPaymentDeadline = null;
  } else if (appointment.amountpaid >= appointment.price * 0.3) {
    // Đã thanh toán cọc 30%
    appointment.depositType = "partial";
    appointment.paymentStatus = "paid";

    // Tính deadline thanh toán phần còn lại = 12h trước giờ khám
    const deadline = new Date(appointment.scheduledDate);
    deadline.setHours(deadline.getHours() - 12);
    appointment.remainingPaymentDeadline = deadline;
  } else {
    // Chưa đủ cọc
    appointment.depositType = "partial";
    appointment.paymentStatus = "pending";
  }

  await appointment.save();

  // Lưu lịch sử thanh toán vào collection Payment
  const newPayment = new Payment({
    maLichKham,
    method,
    amount,
    status: status || "SUCCESS",
    payDate: payDate || new Date().toISOString(),
    gatewayResponse: gatewayResponse || {},
    txnRef,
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
  // Lấy thông tin lịch khám để tính deadline remaining
  const appointment = await MedicalExamination.findById(maLichKham);
  if (!appointment) throw new Error("Không tìm thấy lịch khám");

  const ispartial = amount < appointment.price;
  const remainingDeadline = ispartial
    ? dayjs(appointment.scheduledDate).subtract(12, "hour").toDate()
    : null;

  await MedicalExamination.findByIdAndUpdate(maLichKham, {
    paymentDeadline: expireDate.toDate(),
    paymentStatus: "pending",
    depositType: ispartial ? "partial" : "FULL",
    remainingPaymentDeadline: remainingDeadline,
  });

  const vnp_TxnRef = `${maLichKham}-${Date.now()}`;

  const inputData: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: vnpayConfig.vnp_TmnCode,
    vnp_Amount: (amount * 100).toString(),
    vnp_CurrCode: "VND",
    vnp_TxnRef: vnp_TxnRef,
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
    vnp_TxnRef,
  };
};

const checkPaymentExist = async (txnRef: string) => {
  const payment = await Payment.findOne({ txnRef });

  // Lấy maLichKham từ txnRef format: "maLichKham-<timestamp>"
  const maLichKham = txnRef?.split("-")[0];

  const appointment = await MedicalExamination.findById(maLichKham)
    .populate("doctorId", "fullName position")
    .populate("departmentId", "name")
    .lean();

  return {
    exists: !!payment,
    appointment,
  };
};

const createMomoPaymentUrl = async ({
  maLichKham,
  amount,
  tenNguoiDung,
}: {
  maLichKham: string;
  amount: number;
  tenNguoiDung: string;
}) => {
  // 1. Kiểm tra lịch khám
  const appointment = await MedicalExamination.findById(maLichKham);
  if (!appointment) throw new Error("Không tìm thấy lịch khám");

  // 2. Tạo orderId và requestId unique
  const timestamp = Date.now();
  const orderId = `${maLichKham}-${timestamp}`;
  const requestId = `${maLichKham}-${timestamp}`;

  const orderInfo = `Thanh toán phiếu khám ${maLichKham} của ${tenNguoiDung}`;
  const extraData = "";

  // 3. Tạo raw signature
  const rawSignature = `accessKey=${momoConfig.accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${momoConfig.ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${momoConfig.partnerCode}&redirectUrl=${momoConfig.redirectUrl}&requestId=${requestId}&requestType=${momoConfig.requestType}`;

  const signature = crypto
    .createHmac("sha256", momoConfig.secretKey)
    .update(rawSignature)
    .digest("hex");

  // 4. Request body gửi MoMo
  const requestBody = {
    partnerCode: momoConfig.partnerCode,
    accessKey: momoConfig.accessKey,
    requestId,
    amount: amount.toString(),
    orderId,
    orderInfo,
    redirectUrl: momoConfig.redirectUrl,
    ipnUrl: momoConfig.ipnUrl,
    extraData,
    requestType: momoConfig.requestType,
    signature,
    lang: "vi",
  };

  // 5. Gửi request
  try {
    const response = await axios.post(momoConfig.endpoint, requestBody, {
      headers: { "Content-Type": "application/json" },
    });

    if (response.data?.payUrl) {
      return { status: true, paymentUrl: response.data.payUrl, orderId };
    } else {
      return {
        status: false,
        message:
          response.data?.message || "Không lấy được link thanh toán MoMo",
      };
    }
  } catch (err) {
    console.error("Lỗi tạo payment MoMo:", err.response?.data || err.message);
    throw err;
  }
};

export {
  createPayment,
  createVnPayUrl,
  checkPaymentExist,
  createMomoPaymentUrl,
};
