import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  findAllMedicalExaminations,
  findMedicalExaminationByDoctorID,
  findMedicalExaminationById,
  findMedicalExaminationByPatientID,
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

const getAllMedicalExaminations = async (req: Request, res: Response) => {
  try {
    const examinations = await findAllMedicalExaminations();
    res.status(200).json({ data: examinations });
    return;
  } catch (error) {
    console.error("Error fetching medical examinations:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getMedicalExaminationsByDoctor = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const examinations = await findMedicalExaminationByDoctorID(id);
    res.status(200).json({ data: examinations });
    return;
  } catch (error) {
    console.error("Error fetching medical examinations:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getMedicalExaminationsByPatient = async (req: Request, res: Response) => {
  const { patientId } = req.params;
  try {
    const examinations = await findMedicalExaminationByPatientID(patientId);
    res.status(200).json({ data: examinations });
    return;
  } catch (error) {
    console.error("Error fetching medical examinations:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getMedicalExaminationById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const examination = await findMedicalExaminationByID(id);
    if (!examination) {
      res.status(404).json({ message: "Medical examination not found" });
      return;
    }
    res.status(200).json({ data: examination });
  } catch (error) {
    console.error("Error fetching medical examination:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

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
      giaKhamSauGiamBHYT,
      amountpaid,
      consultationType,
      departmentId,
      depositType,
    } = req.body;

    if (!patientId || !doctorId || !scheduledDate || !scheduledTimeSlot) {
      res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin bắt buộc" });
      return;
    }

    const timeSlot = await TimeSlot.findOne({ timeRange: scheduledTimeSlot });
    if (!timeSlot) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy khung giờ phù hợp",
      });
      return;
    }

    // Lấy lịch làm việc và kiểm tra số lượng hiện tại trong examinationIds
    const workSchedule = await WorkSchedule.findOne({
      doctorId,
      date: new Date(`${scheduledDate}T00:00:00.000Z`),
    });

    if (!workSchedule) {
      res
        .status(404)
        .json({ success: false, message: "Không tìm thấy lịch làm việc" });
      return;
    }

    const slotIndex = workSchedule.slots.findIndex((slot) =>
      slot.timeSlotId.equals(timeSlot._id)
    );

    if (slotIndex === -1) {
      res.status(404).json({
        success: false,
        message: "Không tìm thấy khung giờ trong lịch làm việc",
      });
      return;
    }

    const slot = workSchedule.slots[slotIndex];

    if (slot.examinationIds && slot.examinationIds.length >= 3) {
      res
        .status(400)
        .json({ success: false, message: "Khung giờ này đã đủ 3 lượt đặt" });
      return;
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
      giaKhamSauGiamBHYT,
      amountpaid,
      consultationType,
      departmentId,
      depositType,
    });

    // Cập nhật mảng examinationIds trong slot tương ứng
    const updatePath = `slots.${slotIndex}.examinationIds`;
    const statusPath = `slots.${slotIndex}.status`;

    const updateData: any = {
      $addToSet: {
        [updatePath]: newExam._id,
      },
    };

    // Nếu sau khi thêm là đủ 3 thì gán luôn status = 'booked'
    if ((slot.examinationIds?.length ?? 0) + 1 >= 3) {
      updateData.$set = {
        [statusPath]: "booked",
      };
    }

    await WorkSchedule.updateOne({ _id: workSchedule._id }, updateData);

    res.status(201).json({ success: true, data: newExam });
    return;
  } catch (err: any) {
    console.error("Create examination error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Tạo phiếu khám thất bại",
    });
    return;
  }
};

const putCancelMedicalExamination = async (req: Request, res: Response) => {
  const { id } = req.params;
  console.log("Received cancel request for id:", id);

  try {
    const updatedExam = await cancelMedicalExamination(id);
    res.status(200).json({ success: true, data: updatedExam });
  } catch (error) {
    console.error("Cancel error:", error);

    if (error.message.includes("Không thể hủy")) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error.message.includes("Không tìm thấy")) {
      return res.status(404).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const putUpdateExamination = async (req: Request, res: Response) => {
  try {
    const examinationId = req.params.id;
    const {
      doctorId,
      departmentId,
      scheduledDate,
      scheduledTimeSlot,
      reasonForVisit,
      consultationType,
    } = req.body;

    const updatedExam = await updateMedicalExamination(
      examinationId,
      doctorId,
      departmentId,
      scheduledDate,
      scheduledTimeSlot,
      reasonForVisit,
      consultationType
    );

    return res.status(200).json({ success: true, data: updatedExam });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdatePaymentStatus = async (req: Request, res: Response) => {
  const { id, status } = req.body;
  try {
    const updatedExam = await updatePaymentStatus(id, status);
    res.status(200).json({ data: updatedExam });
    return;
  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const putUpdateMedicalExaminationStatus = async (
  req: Request,
  res: Response
) => {
  const { id, status } = req.body;
  try {
    const updatedExam = await updateStatusMedicalExamination(id, status);
    res.status(200).json({ data: updatedExam });
    return;
  } catch (error) {
    console.error("Error updating medical examination status:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const putUpdateMedicalExaminationResult = async (
  req: Request,
  res: Response
) => {
  const { id, result } = req.body;
  try {
    const updatedExam = await updateResultMedicalExamination(id, result);
    res.status(200).json({ data: updatedExam });
    return;
  } catch (error) {
    console.error("Error updating medical examination result:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getPatientBySpecialty = async (req, res) => {
  try {
    const { departmentId } = req.params;
    if (!departmentId) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu departmentId" });
    }

    const data = await findPatientBySpecialty(departmentId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const postCreateClinicalOrders = async (req: Request, res: Response) => {
  try {
    const { appointmentId, xetNghiem, chanDoanHinhAnh } = req.body;
    const result = await createClinicalOrders({
      appointmentId,
      xetNghiem,
      chanDoanHinhAnh,
    });

    return res.json({
      success: true,
      message: "Tạo chỉ định cận lâm sàng thành công",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const postUpdateRecordPaymentStatus = async (req: Request, res: Response) => {
  try {
    const { type, id, status } = req.body;
    if (!type || !id || !status) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    const updated = await updateRecordPaymentStatus(type, id, status);
    res.status(200).json({ message: "Cập nhật thành công", data: updated });
  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(500).json({ message: "Internal server error" });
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
  postUpdateRecordPaymentStatus,
};
