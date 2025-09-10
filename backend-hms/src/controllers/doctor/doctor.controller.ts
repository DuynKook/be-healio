import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  createWorkSchedule,
  findListMedication,
  findMedicalExaminationByDoctorID,
  findMedicalExaminationByID,
  findMedicalExaminationByPatientID,
  findWorkScheduleByDate,
  findWorkScheduleByDoctorID,
  getAllTimeSlots,
  getListDepartment,
  getListPosition,
  getPhieuXetNghiemByMedicalId,
  taoChiDinhCanLamSang,
  updateResultMedicalExamination,
  updateStatusMedicalExamination,
} from "src/services/doctor/doctor.services";

const getMedicalExaminationsByPatient = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const examinations = await findMedicalExaminationByPatientID(id);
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

const updateMedicalExaminationStatus = async (req: Request, res: Response) => {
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

const updateMedicalExaminationResult = async (req: Request, res: Response) => {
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

const getWorkScheduleByDoctor = async (req: Request, res: Response) => {
  const { doctorId } = req.params;
  try {
    const schedules = await findWorkScheduleByDoctorID(doctorId);
    res.status(200).json({ data: schedules });
    return;
  } catch (error) {
    console.error("Error fetching work schedules:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getWorkScheduleByDates = async (req: Request, res: Response) => {
  const { id, date } = req.params;
  try {
    const schedules = await findWorkScheduleByDate(id, new Date(date));
    res.status(200).json({ data: schedules });
    return;
  } catch (error) {
    console.error("Error fetching work schedules by date:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getDepartment = async (req: Request, res: Response) => {
  try {
    const departments = await getListDepartment(); // Lấy danh sách phòng ban từ service

    res.status(200).json({ data: departments }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getPosition = async (req: Request, res: Response) => {
  try {
    const positions = await getListPosition(); // Lấy danh sách vị trí từ service
    res.status(200).json({ data: positions }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getTimeSlots = async (req: Request, res: Response) => {
  try {
    const listTimeSlots = await getAllTimeSlots(); // Lấy danh sách khung giờ từ service
    res.status(200).json({ data: listTimeSlots }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error fetching time slots:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const postCreateWorkSchedule = async (req: Request, res: Response) => {
  try {
    const schedule = await createWorkSchedule(req.body);
    res
      .status(201)
      .json({ message: "Lịch làm việc đã được tạo/cập nhật", data: schedule });
    return;
  } catch (error) {
    console.error("Error creating schedule:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
    return;
  }
};

const getPhieuXetNghiem = async (req: Request, res: Response) => {
  try {
    const phieuXetNghiem = await getPhieuXetNghiemByMedicalId(req.params.id);
    res.status(200).json({ data: phieuXetNghiem });
    return;
  } catch (error) {
    console.error("Error fetching phieu xet nghiem:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const createChiDinhCanLamSang = async (req: Request, res: Response) => {
  try {
    const { appointmentId, xetNghiem, chanDoanHinhAnh } = req.body;
    const result = await taoChiDinhCanLamSang({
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

const getListMedication = async (req: Request, res: Response) => {
  try {
    const medications = await findListMedication();
    res.status(200).json({ data: medications });
    return;
  } catch (error) {
    console.error("Error fetching medications:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export {
  getMedicalExaminationsByPatient,
  getMedicalExaminationsByDoctor,
  getMedicalExaminationById,
  updateMedicalExaminationStatus,
  updateMedicalExaminationResult,
  getWorkScheduleByDoctor,
  getWorkScheduleByDates,
  getDepartment,
  getPosition,
  getTimeSlots,
  postCreateWorkSchedule,
  getPhieuXetNghiem,
  createChiDinhCanLamSang,
  getListMedication,
};
