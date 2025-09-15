import { Request, Response } from "express";
import {
  findAllMedicalExaminations,
  findMedicalExaminationByDoctorID,
  findMedicalExaminationByPatientID,
  findMedicalExaminationByID,
  createMedicalExamination,
  updateMedicalExamination,
  cancelMedicalExamination,
  updatePaymentStatus,
  updateStatusMedicalExamination,
  updateResultMedicalExamination,
  createClinicalOrders,
  findPatientBySpecialty,
  updateRecordPaymentStatus,
} from "services/medicalExamination/medicalExamination.service";
import WorkSchedules from "models/WorkSchedules";
import TimeSlot from "models/TimeSlot";
import WorkSlot from "models/WorkSlot";

/**
 * GET /api/medical-examinations
 */
const getAllMedicalExaminations = async (_req: Request, res: Response) => {
  try {
    const data = await findAllMedicalExaminations();
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("getAllMedicalExaminations error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * GET /api/medical-examinations/doctor/:id
 */
const getMedicalExaminationsByDoctor = async (req: Request, res: Response) => {
  try {
    const data = await findMedicalExaminationByDoctorID(req.params.id);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("getMedicalExaminationsByDoctor error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * GET /api/medical-examinations/patient/:id
 */
const getMedicalExaminationsByPatient = async (req: Request, res: Response) => {
  try {
    const data = await findMedicalExaminationByPatientID(req.params.patientId);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("getMedicalExaminationsByPatient error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * GET /api/medical-examinations/:id
 */
const getMedicalExaminationById = async (req: Request, res: Response) => {
  try {
    const exam = await findMedicalExaminationByID(req.params.id);
    if (!exam) {
      return res
        .status(404)
        .json({ success: false, message: "Medical examination not found" });
    }
    return res.status(200).json({ success: true, data: exam });
  } catch (error) {
    console.error("getMedicalExaminationById error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * POST /api/medical-examinations
 */
const postCreateMedicalExamination = async (req: Request, res: Response) => {
  try {
    const {
      patientProfileId,
      patientId,
      doctorId,
      scheduledDate,
      scheduledTimeSlot,
      reasonForVisit,
      paymentMethod,
      paymentStatus,
      price,
      discountedPrice,
      consultationType,
      departmentId,
    } = req.body;

    if (!patientId || !doctorId || !scheduledDate || !scheduledTimeSlot) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin bắt buộc" });
    }

    // Tìm timeSlot
    const timeSlot = await TimeSlot.findOne({ timeRange: scheduledTimeSlot });
    if (!timeSlot) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy khung giờ phù hợp" });
    }

    // Tìm workSchedule trong ngày
    const workSchedule = await WorkSchedules.findOne({
      doctorId,
      date: new Date(`${scheduledDate}T00:00:00.000Z`),
    });
    if (!workSchedule) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy lịch làm việc" });
    }

    // Tìm workSlot ứng với lịch + timeSlot
    const workSlot = await WorkSlot.findOne({
      workScheduleId: workSchedule._id,
      timeSlotId: timeSlot._id,
    });
    if (!workSlot) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Không tìm thấy khung giờ trong lịch làm việc",
        });
    }
    if (workSlot.status === "booked") {
      return res
        .status(400)
        .json({ success: false, message: "Khung giờ này đã được đặt" });
    }

    // Tạo phiếu khám
    const newExam = await createMedicalExamination({
      patientProfileId,
      patientId,
      doctorId,
      scheduledDate,
      scheduledTimeSlot,
      reasonForVisit,
      paymentMethod,
      paymentStatus,
      price,
      discountedPrice,
      consultationType,
      departmentId,
      timeSlotId: timeSlot._id,
    });

    // Gán phiếu khám vào workSlot
    workSlot.examinationId = newExam._id;
    workSlot.status = "booked";
    await workSlot.save();

    return res.status(201).json({ success: true, data: newExam });
  } catch (error: any) {
    console.error("postCreateMedicalExamination error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: error.message || "Tạo phiếu khám thất bại",
      });
  }
};

/**
 * PUT /api/medical-examinations/cancel/:id
 */
const putCancelMedicalExamination = async (req: Request, res: Response) => {
  try {
    const updatedExam = await cancelMedicalExamination(req.params.id);
    return res.status(200).json({ success: true, data: updatedExam });
  } catch (error: any) {
    console.error("putCancelMedicalExamination error:", error);
    if (error.message.includes("Không thể hủy")) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error.message.includes("Không tìm thấy")) {
      return res.status(404).json({ success: false, message: error.message });
    }
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * PUT /api/medical-examinations/:id
 */
const putUpdateExamination = async (req: Request, res: Response) => {
  try {
    const updatedExam = await updateMedicalExamination(
      req.params.id,
      req.body.doctorId,
      req.body.departmentId,
      req.body.scheduledDate,
      req.body.scheduledTimeSlot,
      req.body.reasonForVisit,
      req.body.consultationType
    );
    return res.status(200).json({ success: true, data: updatedExam });
  } catch (error: any) {
    console.error("putUpdateExamination error:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/medical-examinations/payment-status
 */
const putUpdatePaymentStatus = async (req: Request, res: Response) => {
  try {
    const updatedExam = await updatePaymentStatus(req.body.id, req.body.status);
    return res.status(200).json({ success: true, data: updatedExam });
  } catch (error) {
    console.error("putUpdatePaymentStatus error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * PUT /api/medical-examinations/status
 */
const putUpdateMedicalExaminationStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const updatedExam = await updateStatusMedicalExamination(
      req.body.id,
      req.body.status
    );
    return res.status(200).json({ success: true, data: updatedExam });
  } catch (error) {
    console.error("putUpdateMedicalExaminationStatus error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * PUT /api/medical-examinations/result
 */
const putUpdateMedicalExaminationResult = async (
  req: Request,
  res: Response
) => {
  try {
    const updatedExam = await updateResultMedicalExamination(
      req.body.id,
      req.body.result
    );
    return res.status(200).json({ success: true, data: updatedExam });
  } catch (error) {
    console.error("putUpdateMedicalExaminationResult error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

/**
 * GET /api/medical-examinations/patients/specialty/:departmentId
 */
const getPatientBySpecialty = async (req: Request, res: Response) => {
  try {
    if (!req.params.departmentId) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu departmentId" });
    }
    const data = await findPatientBySpecialty(req.params.departmentId);
    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    console.error("getPatientBySpecialty error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/medical-examinations/clinical-orders
 */
const postCreateClinicalOrders = async (req: Request, res: Response) => {
  try {
    const result = await createClinicalOrders(req.body);
    return res.status(201).json({
      success: true,
      message: "Tạo chỉ định cận lâm sàng thành công",
      data: result,
    });
  } catch (error: any) {
    console.error("postCreateClinicalOrders error:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/medical-examinations/record-payment
 */
const putUpdateRecordPaymentStatus = async (req: Request, res: Response) => {
  try {
    const { type, id, status } = req.body;
    if (!type || !id || !status) {
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu" });
    }
    const updated = await updateRecordPaymentStatus(type, id, status);
    return res
      .status(200)
      .json({ success: true, message: "Cập nhật thành công", data: updated });
  } catch (error) {
    console.error("putUpdateRecordPaymentStatus error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export {
  getAllMedicalExaminations,
  getMedicalExaminationsByDoctor,
  getMedicalExaminationById,
  getMedicalExaminationsByPatient,
  postCreateMedicalExamination,
  putUpdateExamination,
  putCancelMedicalExamination,
  putUpdatePaymentStatus,
  putUpdateMedicalExaminationStatus,
  putUpdateMedicalExaminationResult,
  postCreateClinicalOrders,
  getPatientBySpecialty,
  putUpdateRecordPaymentStatus,
  
};
