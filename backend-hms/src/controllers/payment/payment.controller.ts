import { Request, Response } from "express";
import MedicalExamination from "models/MedicalExaminations";
import Payment from "models/Payments";
import WorkSchedule from "models/WorkSchedules";
import {
  checkPaymentExist,
  createPayment,
  createVnPayUrl,
  createMomoPaymentUrl,
} from "src/services/payment/payment.service";

const handleCreatePayment = async (req: Request, res: Response) => {
  try {
    const {
      maLichKham,
      method,
      amount,
      status,
      payDate,
      gatewayResponse,
      txnRef,
    } = req.body;

    if (!maLichKham || !method || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: maLichKham, method, or amount.",
      });
    }

    // Tạo record thanh toán mới
    const payment = await createPayment({
      maLichKham,
      method,
      amount,
      status,
      payDate,
      gatewayResponse,
      txnRef,
    });

    // Lấy lịch khám
    const appointment = await MedicalExamination.findById(maLichKham)
      .populate({
        path: "doctorId",
        select: "fullName positionId departmentId",
        populate: [
          { path: "positionId", select: "name" },
          { path: "departmentId", select: "name" },
        ],
      })
      .populate("patientId", "fullName gender dateOfBirth email phone");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lịch khám sau khi tạo thanh toán.",
      });
    }

    // Tính tổng số tiền đã thanh toán của lịch khám này (đã cộng tất cả payment)
    const payments = await Payment.find({ maLichKham, status: "SUCCESS" });
    const totalpaid = payments.reduce((sum, p) => sum + p.amount, 0);

    const totalPrice = appointment.giaKhamSauGiamBHYT || appointment.price || 0;

    // Kiểu union của paymentStatus
    type PaymentStatus =
      | "pending"
      | "cancelled"
      | "partial"
      | "paid"
      | "refunded"
      | "failed"
      | "unpaid";

    let newPaymentStatus: PaymentStatus = appointment.paymentStatus;

    if (totalPrice > 0) {
      if (totalpaid >= totalPrice) {
        newPaymentStatus = "paid";
      } else if (totalpaid > 0 && totalpaid < totalPrice) {
        newPaymentStatus = "partial";
      } else {
        newPaymentStatus = "pending";
      }
    } else {
      newPaymentStatus = "pending";
    }

    // Cập nhật trạng thái nếu thay đổi
    if (newPaymentStatus !== appointment.paymentStatus) {
      appointment.paymentStatus = newPaymentStatus;
      await appointment.save();
    }

    const doctor: any = appointment.doctorId;

    const examinationType = await getExaminationType(
      appointment._id,
      appointment.scheduledDate,
      appointment.doctorId
    );

    const patient = appointment.patientId as {
      fullName: string;
      email: string;
    };

    const resultData = {
      patientName: patient.fullName,
      patientEmail: patient.email || "N/A",
      doctorName: doctor?.fullName || "N/A",
      department: Array.isArray(doctor?.departmentId)
        ? doctor.departmentId.map((d: any) => d.name).join(", ")
        : "N/A",
      position: Array.isArray(doctor?.positionId)
        ? doctor.positionId.map((p: any) => p.name).join(", ")
        : "N/A",
      appointmentDate: appointment.scheduledDate,
      appointmentTime: appointment.scheduledTimeSlot,
      consultationType: examinationType,
      paymentMethod: method,
      price: appointment.price,
      giaKhamSauGiamBHYT: appointment.giaKhamSauGiamBHYT,
      amount: totalpaid,
      location:
        examinationType === "offline"
          ? "Phòng khám A1, Bệnh viện XYZ"
          : examinationType === "online"
          ? "Khám trực tuyến"
          : "Chưa rõ",
      queueNumber: appointment.queueNumber || "Đang cập nhật",
      maLichKham: appointment._id,
      paymentStatus: appointment.paymentStatus,
      paymentDeadline: appointment.paymentDeadline,
    };

    return res.status(201).json({
      success: true,
      message: "Tạo thanh toán và cập nhật lịch khám thành công.",
      data: payment,
      appointmentInfo: resultData,
    });
  } catch (err: any) {
    console.error("handleCreatePayment error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Lỗi hệ thống khi tạo thanh toán.",
    });
  }
};

const getExaminationType = async (appointmentId, date, doctorId) => {
  const workSchedule = await WorkSchedule.findOne({
    "slots.examinationIds": appointmentId,
    date,
    doctorId,
  });

  if (workSchedule) {
    for (const slot of workSchedule.slots) {
      if (
        slot.examinationIds.some(
          (examId: any) => examId.toString() === appointmentId.toString()
        )
      ) {
        return slot.examinationType;
      }
    }
  }
  return "N/A";
};
const handleCreateVnPayUrl = async (req: Request, res: Response) => {
  try {
    const { maLichKham, amount, tenNguoiDung } = req.body;

    if (!maLichKham || !amount || !tenNguoiDung) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: maLichKham, amount, or tenNguoiDung.",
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

const checkPaymentExists = async (req: Request, res: Response) => {
  const { txnRef } = req.params;

  if (!txnRef) {
    return res.status(400).json({
      success: false,
      message: "Missing required parameter: txnRef",
    });
  }

  try {
    const result = await checkPaymentExist(txnRef);

    return res.status(200).json({
      success: true,
      data: result, // { exists, appointment }
    });
  } catch (error) {
    console.error("Lỗi khi kiểm tra thanh toán:", error);
    return res.status(500).json({
      success: false,
      message: "Đã xảy ra lỗi khi kiểm tra thông tin thanh toán",
    });
  }
};

const handleCreateMomoUrl = async (req: Request, res: Response) => {
  try {
    const { maLichKham, amount, tenNguoiDung } = req.body;

    if (!maLichKham || !amount || !tenNguoiDung) {
      return res.status(400).json({
        success: false,
        message:
          "Missing required fields: maLichKham, amount, or tenNguoiDung.",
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
