import { Request, Response } from "express";
import {
  assignMonthlyWorkSchedules,
  copyWorkScheduleToMonth,
  createOrUpdateWorkSchedule,
  findAvailableDates,
  findAvailableTimeSlots,
  findMonthlyWorkSchedules,
  findWeeklyWorkSchedule,
  findWorkScheduleByDate,
  findWorkScheduleByDoctorId,
  updateWorkSchedule,
} from "services/workSchedule/workSchedule.service";

const postAssignMonthlyWorkSchedules = async (req: Request, res: Response) => {
  try {
    const { assignments } = req.body;
    const results = await assignMonthlyWorkSchedules(assignments);
    return res.status(200).json({
      success: true,
      message: "Phân công lịch làm việc theo tháng thành công",
      data: results,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Phân công thất bại",
    });
  }
};

const getWeeklySchedules = async (req: Request, res: Response) => {
  try {
    const weekOffset = Number(req.query.weekOffset || 0);
    const result = await findWeeklyWorkSchedule(weekOffset);
    return res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const postCopyMonthlySchedules = async (req: Request, res: Response) => {
  try {
    const { sourceYear, sourceMonth, targetYear, targetMonth } = req.body;
    const count = await copyWorkScheduleToMonth(
      sourceYear,
      sourceMonth,
      targetYear,
      targetMonth
    );
    return res.status(200).json({
      success: true,
      message: `Đã sao chép ${count} lịch làm việc từ ${sourceMonth}/${sourceYear} sang ${targetMonth}/${targetYear}`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get work schedule by doctor
const getWorkSchedulesByDoctor = async (req: Request, res: Response) => {
  const { doctorId } = req.params;
  try {
    const schedules = await findWorkScheduleByDoctorId(doctorId);
    res.status(200).json({ data: schedules });
  } catch (error) {
    console.error("Lỗi khi lấy lịch làm việc:", error);
    res.status(500).json({ message: "Lỗi máy chủ nội bộ" });
  }
};

// Get work schedule by doctor and date
const getWorkScheduleByDate = async (req: Request, res: Response) => {
  const { id, date } = req.params;
  try {
    const schedules = await findWorkScheduleByDate(id, new Date(date));
    res.status(200).json({ data: schedules });
  } catch (error) {
    console.error("Lỗi khi lấy lịch làm việc theo ngày:", error);
    res.status(500).json({ message: "Lỗi máy chủ nội bộ" });
  }
};

// Create or update work schedule
const postCreateOrUpdateWorkSchedule = async (req: Request, res: Response) => {
  try {
    if (!req.body.shiftId) {
      return res.status(400).json({ message: "Thiếu shiftId" });
    }

    const schedule = await createOrUpdateWorkSchedule(req.body);
    res.status(201).json({
      message: "Tạo/Cập nhật lịch làm việc thành công",
      data: schedule,
    });
  } catch (error: any) {
    console.error("Lỗi khi tạo lịch làm việc:", error);
    res.status(500).json({
      message: "Lỗi máy chủ nội bộ",
      error: error.message,
    });
  }
};

// Get available dates
const getAvailableDatesController = async (req: Request, res: Response) => {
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
    res.status(500).json({ message: "Lỗi khi lấy ngày khả dụng" });
  }
};

// Get available time slots
const getAvailableTimeSlotsController = async (req: Request, res: Response) => {
  try {
    const { doctorId, date, consultationType, shiftId } = req.query;
    if (!doctorId || !date || !consultationType || !shiftId) {
      return res.status(400).json({
        message: "Thiếu doctorId, date, consultationType hoặc shiftId",
      });
    }
    const slots = await findAvailableTimeSlots(
      doctorId as string,
      new Date(date as string),
      consultationType as string,
      shiftId as string
    );
    res.json({ data: slots });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy khung giờ khả dụng" });
  }
};

const putUpdateWorkSchedule = async (req: Request, res: Response) => {
  try {
    const { scheduleId } = req.params;
    const updateData = req.body;

    if (!scheduleId) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu scheduleId" });
    }

    const updatedSchedule = await updateWorkSchedule(scheduleId, updateData);

    return res.status(200).json({
      success: true,
      message: "Cập nhật lịch làm việc thành công",
      data: updatedSchedule,
    });
  } catch (error: any) {
    console.error("Lỗi khi cập nhật lịch làm việc:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Lỗi máy chủ nội bộ",
    });
  }
};

const getMonthlySchedules = async (req: Request, res: Response) => {
  try {
    const { year, month } = req.query;
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: "Thiếu năm hoặc tháng",
      });
    }

    const data = await findMonthlyWorkSchedules(Number(year), Number(month));

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Lỗi khi lấy lịch theo tháng:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Lỗi máy chủ nội bộ",
    });
  }
};

export {
  postAssignMonthlyWorkSchedules,
  getWeeklySchedules,
  postCopyMonthlySchedules,
  getWorkSchedulesByDoctor,
  getWorkScheduleByDate,
  postCreateOrUpdateWorkSchedule,
  getAvailableDatesController,
  getAvailableTimeSlotsController,
  putUpdateWorkSchedule,
  getMonthlySchedules,
};
