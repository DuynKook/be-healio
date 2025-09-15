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
import mongoose from "mongoose";

const createPayment = async (paymentData: {
  medicalExaminationId: string;
  method: string;
  amount: number;
  status?: string;
  payDate?: Date;
  gatewayResponse?: any;
  txnRef?: string;
}) => {
  const {
    medicalExaminationId,
    method,
    amount,
    status,
    payDate,
    gatewayResponse,
    txnRef,
  } = paymentData;

  const appointment = await MedicalExamination.findById(medicalExaminationId);
  if (!appointment) throw new Error("Không tìm thấy lịch khám.");

  const newPayment = new Payment({
    medicalExaminationId,
    method: method,
    amount,
    status: status || "success",
    payDate: payDate || new Date(),
    gatewayResponse: gatewayResponse || {},
    txnRef,
  });

  await newPayment.save();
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

const getPaymentStatus = async (medicalExaminationId: string) => {
  const appointment = await MedicalExamination.findById(
    medicalExaminationId
  ).lean();
  if (!appointment) throw new Error("Không tìm thấy lịch khám");

  const payments = await Payment.aggregate([
    {
      $match: {
        medicalExaminationId: new mongoose.Types.ObjectId(medicalExaminationId),
        status: "success",
      },
    },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  const amountPaid = payments[0]?.total || 0;

  let paymentStatus: "pending" | "partial" | "paid" | "refunded";
  if (amountPaid >= appointment.price) {
    paymentStatus = "paid";
  } else if (amountPaid >= appointment.price * 0.3) {
    paymentStatus = "partial";
  }

  return { appointment, amountPaid, paymentStatus };
};

const checkPaymentExist = async (txnRef: string) => {
  // 1. Tìm payment theo txnRef
  const payment = await Payment.findOne({ txnRef });

  // 2. Lấy appointmentId từ txnRef (txnRef format: {maLichKham}-{timestamp})
  const medicalExaminationId = txnRef?.split("-")[0];

  const appointment = await MedicalExamination.findById(medicalExaminationId)
    .populate("doctorId", "fullName positionId departmentId")
    .lean();

  if (!appointment) {
    return {
      exists: false,
      appointment: null,
      amountPaid: 0,
      paymentStatus: "pending",
    };
  }

  // 3. Tính toán lại tổng tiền đã trả và trạng thái
  const { amountPaid, paymentStatus } = await getPaymentStatus(
    medicalExaminationId
  );

  return {
    exists: !!payment,
    appointment,
    amountPaid,
    paymentStatus,
  };
};

export {
  createPayment,
  createVnPayUrl,
  checkPaymentExist,
  createMomoPaymentUrl,
  getPaymentStatus,
};
