import { Request, Response } from "express";
import MedicalExamination from "models/MedicalExaminations";
import Payment from "models/Payments";
import WorkSchedule from "models/WorkSchedules";
import WorkSlot from "models/WorkSlot";
import {
  checkPaymentExist,
  createPayment,
  createVnPayUrl,
  createMomoPaymentUrl,
  getPaymentStatus, // helper service để check cọc/đủ
} from "src/services/payment/payment.service";

const handleCreatePayment = async (req: Request, res: Response) => {
  try {
    const {
      medicalExaminationId,
      method,
      amount,
      status,
      payDate,
      gatewayResponse,
      txnRef,
    } = req.body;

    if (!medicalExaminationId || !method || amount === undefined) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: medicalExaminationId, method, or amount.",
      });
    }

    const payment = await createPayment({
      medicalExaminationId,
      method,
      amount,
      status,
      payDate,
      gatewayResponse,
      txnRef,
    });

    // cập nhật lại trạng thái thanh toán
    const { appointment, amountPaid, paymentStatus } = await getPaymentStatus(
      medicalExaminationId
    );

    if (appointment && paymentStatus !== appointment.paymentStatus) {
      await MedicalExamination.findByIdAndUpdate(medicalExaminationId, {
        paymentStatus,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Tạo thanh toán thành công",
      data: { payment, amountPaid, paymentStatus },
    });
  } catch (err: any) {
    console.error("handleCreatePayment error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Lỗi hệ thống khi tạo thanh toán.",
    });
  }
};

const getExaminationType = async (
  appointmentId: string,
  date: Date,
  doctorId: string
) => {
  // Tìm workSchedule của bác sĩ trong ngày
  const workSchedule = await WorkSchedule.findOne({ date, doctorId }).lean();
  if (!workSchedule) return "N/A";

  // Tìm slot thuộc workSchedule này có gán examinationId = appointmentId
  const workSlot = await WorkSlot.findOne({
    workScheduleId: workSchedule._id,
    examinationId: appointmentId,
  }).lean();

  return workSlot?.examinationType || "N/A";
};

const handleCreateVnPayUrl = async (req: Request, res: Response) => {
  try {
    const { maLichKham, amount, tenNguoiDung } = req.body;

    if (!maLichKham || !amount || !tenNguoiDung) {
      return res.status(400).json({
        success: false,
        message: "Thiếu dữ liệu: maLichKham, amount, tenNguoiDung.",
      });
    }

    const ip =
      (req.headers["x-forwarded-for"] as string) ||
      req.socket.remoteAddress ||
      "127.0.0.1";

    const result = await createVnPayUrl({
      maLichKham,
      amount,
      tenNguoiDung,
      ipAddr: Array.isArray(ip) ? ip[0] : ip,
    });

    return res.json({ success: true, ...result });
  } catch (err: any) {
    console.error("handleCreateVnPayUrl error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

/**
 * Kiểm tra thanh toán theo txnRef
 */
const checkPaymentExists = async (req: Request, res: Response) => {
  const { txnRef } = req.params;

  if (!txnRef) {
    return res.status(400).json({
      success: false,
      message: "Thiếu tham số: txnRef",
    });
  }

  try {
    const result = await checkPaymentExist(txnRef);
    return res.status(200).json({
      success: true,
      data: result, // { exists, appointment, amountPaid, paymentStatus }
    });
  } catch (error) {
    console.error("Lỗi khi kiểm tra thanh toán:", error);
    return res.status(500).json({
      success: false,
      message: "Đã xảy ra lỗi khi kiểm tra thông tin thanh toán",
    });
  }
};

/**
 * Tạo link MoMo
 */
const handleCreateMomoUrl = async (req: Request, res: Response) => {
  try {
    const { maLichKham, amount, tenNguoiDung } = req.body;

    if (!maLichKham || !amount || !tenNguoiDung) {
      return res.status(400).json({
        success: false,
        message: "Thiếu dữ liệu: maLichKham, amount, tenNguoiDung.",
      });
    }

    const result = await createMomoPaymentUrl({
      maLichKham,
      amount,
      tenNguoiDung,
    });

    return res.json({ success: true, ...result });
  } catch (err: any) {
    console.error("handleCreateMomoUrl error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

export {
  handleCreatePayment,
  handleCreateVnPayUrl,
  getExaminationType,
  checkPaymentExists,
  handleCreateMomoUrl,
};
