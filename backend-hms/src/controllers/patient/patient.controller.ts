import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  cancelMedicalExamination,
  createMedicalExamination,
  findMedicalExaminationByPatientID,
  updatePaymentStatus,
  updatePatientProfile,
  createPatientProfile,
  findPatientProfilesByUserID,
  findPatientProfilesById,
  findMedicalExaminationById,
  findAvailableDates,
  findAvailableTimeSlots,
  updateMedicalExamination,
  fetchTestsByMedicalExamination,
} from "src/services/patient/patient.services";
import { getListDoctor } from "src/services/admin/admin.services";
import WorkSchedule from "models/WorkSchedules";
import MedicalExamination from "models/MedicalExaminations";
import PatientProfile from "models/PatientProfile";
import TimeSlot from "models/TimeSlot";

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
    const examination = await findMedicalExaminationById(id);
    if (!examination) {
      res.status(404).json({ message: "Không tìm thấy phiếu khám" });
      return;
    }
    res.status(200).json({ data: examination });
    return;
  } catch (error) {
    console.error("Error fetching medical examination:", error);
    res.status(500).json({ message: "Internal server error" });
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

//fetch doctor:
const getAllDoctors = async (req: Request, res: Response) => {
  try {
    const doctors = await getListDoctor(); // Lấy danh sách bác sĩ từ service
    res.status(200).json({ data: doctors }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

//fetch patient profile

const getProfilePatientByUserID = async (req: Request, res: Response) => {
  const { patientId } = req.params;
  try {
    const profiles = await findPatientProfilesByUserID(patientId);
    res.status(200).json({ data: profiles });
  } catch (error) {
    console.error("Error fetching profile:", error.message, error.stack);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getProfilePatientById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const profile = await findPatientProfilesById(id);
    res.status(200).json({ data: profile });
    return;
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const putUpdatePatientProfile = async (req: Request, res: Response) => {
  try {
    const {
      patientId,
      fullName,
      dateOfBirth,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      email,
      ethnicity,
      insuranceNumber,
      address,
    } = req.body;

    // Gọi hàm xử lý update, nhận về profile vừa cập nhật
    const updatedProfile = await updatePatientProfile(
      patientId,
      fullName,
      dateOfBirth ? new Date(dateOfBirth) : undefined,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      email,
      ethnicity,
      insuranceNumber,
      address
    );

    res.status(200).json({
      success: true,
      message: "Cập nhật hồ sơ bệnh nhân thành công",
      profile: updatedProfile, // trả về profile mới
    });
    return;
  } catch (error) {
    console.error("Lỗi cập nhật hồ sơ bệnh nhân:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi cập nhật hồ sơ bệnh nhân",
    });
    return;
  }
};

const postCreatePatientProfile = async (req: Request, res: Response) => {
  try {
    const {
      patientId,
      fullName,
      dateOfBirth,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      insuranceNumber,
      email,
      ethnicity,
      address,
    } = req.body;

    // Kiểm tra trùng
    const existingPhone = await PatientProfile.findOne({ phoneNumber });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: "Số điện thoại đã được sử dụng",
      });
    }

    const existingEmail = await PatientProfile.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email đã được sử dụng",
      });
    }

    const existingIdentity = await PatientProfile.findOne({ identityNumber });
    if (existingIdentity) {
      return res.status(400).json({
        success: false,
        message: "CCCD/CMND đã được sử dụng",
      });
    }

    if (insuranceNumber) {
      const existingInsurance = await PatientProfile.findOne({
        insuranceNumber,
      });
      if (existingInsurance) {
        return res.status(400).json({
          success: false,
          message: "Số bảo hiểm y tế đã được sử dụng",
        });
      }
    }

    // Gọi service tạo mới hồ sơ
    const newProfile = await createPatientProfile(
      patientId,
      fullName,
      dateOfBirth ? new Date(dateOfBirth) : null,
      phoneNumber,
      gender,
      occupation,
      identityNumber,
      insuranceNumber,
      email,
      ethnicity,
      address
    );

    res.status(201).json({
      success: true,
      message: "Tạo hồ sơ bệnh nhân thành công",
      profile: newProfile,
    });
  } catch (err: any) {
    console.error("Lỗi khi tạo hồ sơ bệnh nhân:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Tạo hồ sơ thất bại",
    });
  }
};

const getAvailableDates = async (req: Request, res: Response) => {
  try {
    const { doctorId, consultationType } = req.query;

    if (!doctorId || !consultationType) {
      return res
        .status(400)
        .json({ message: "Thiếu doctorId hoặc consultationType" });
    }

    const dates = await findAvailableDates(
      doctorId as string,
      consultationType as string
    );
    res.json({ data: dates });
  } catch (err) {
    res.status(500).json({ message: "Lỗi lấy danh sách ngày" });
  }
};

const getAvailableTimeSlots = async (req: Request, res: Response) => {
  try {
    const { doctorId, date, consultationType } = req.query;

    if (!doctorId || !date || !consultationType) {
      return res
        .status(400)
        .json({ message: "Thiếu doctorId, date hoặc consultationType" });
    }

    const slots = await findAvailableTimeSlots(
      doctorId as string,
      new Date(date as string),
      consultationType as string
    );
    res.json({ data: slots });
  } catch (err) {
    res.status(500).json({ message: "Lỗi lấy khung giờ" });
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

const getTestsByMedicalExaminationController = async (
  req: Request,
  res: Response
) => {
  try {
    const { medicalExaminationId } = req.query;
    const tests = await fetchTestsByMedicalExamination(
      medicalExaminationId as string
    );
    res.json({ success: true, data: tests });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export {
  postCreateMedicalExamination,
  getMedicalExaminationsByPatient,
  putCancelMedicalExamination,
  getAllDoctors,
  putUpdatePaymentStatus,
  putUpdatePatientProfile,
  postCreatePatientProfile,
  getProfilePatientById,
  getProfilePatientByUserID,
  getMedicalExaminationById,
  getAvailableDates,
  getAvailableTimeSlots,
  putUpdateExamination,
  getTestsByMedicalExaminationController,
};
