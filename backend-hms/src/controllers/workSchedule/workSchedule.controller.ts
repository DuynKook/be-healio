import { Request, Response } from "express";
import "dotenv/config";
import {
  assignMonthlyWorkSchedules,
  copyWorkScheduleToMonth,
  createOrUpdateWorkSchedule,
  findAvailableDates,
  findAvailableTimeSlots,
  findWorkScheduleByDate,
  findWorkScheduleByDoctorId,
  getWeeklyWorkSchedule,
} from "services/workSchedule/workSchedule.service";

// Assign monthly work schedules
const postAssignMonthlyWorkSchedules = async (req: Request, res: Response) => {
  try {
    const { assignments } = req.body;
    const results = await assignMonthlyWorkSchedules(assignments);

    return res.status(200).json({
      success: true,
      message: "Assigned monthly work schedules successfully",
      data: results,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Assignment failed",
    });
  }
};

// Get work schedule by week
const getWeeklySchedules = async (req: Request, res: Response) => {
  try {
    const weekOffset = Number(req.query.weekOffset || 0);
    const result = await getWeeklyWorkSchedule(weekOffset);

    return res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Copy work schedule from one month to another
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
      message: `Copied ${count} schedules from ${sourceMonth}/${sourceYear} to ${targetMonth}/${targetYear}`,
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
    return;
  } catch (error) {
    console.error("Error fetching work schedules:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

// Get work schedule by doctor and date
const getWorkScheduleByDate = async (req: Request, res: Response) => {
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

// Create or update work schedule
const postCreateOrUpdateWorkSchedule = async (req: Request, res: Response) => {
  try {
    const schedule = await createOrUpdateWorkSchedule(req.body);
    res.status(201).json({
      message: "Work schedule created/updated successfully",
      data: schedule,
    });
    return;
  } catch (error) {
    console.error("Error creating schedule:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
    return;
  }
};

// Get available dates
const getAvailableDatesController = async (req: Request, res: Response) => {
  try {
    const { doctorId, consultationType } = req.query;

    if (!doctorId || !consultationType) {
      return res
        .status(400)
        .json({ message: "Missing doctorId or consultationType" });
    }

    const dates = await findAvailableDates(
      doctorId as string,
      consultationType as string
    );
    res.json({ data: dates });
  } catch (err) {
    res.status(500).json({ message: "Error fetching available dates" });
  }
};

// Get available time slots
const getAvailableTimeSlotsController = async (req: Request, res: Response) => {
  try {
    const { doctorId, date, consultationType } = req.query;

    if (!doctorId || !date || !consultationType) {
      return res
        .status(400)
        .json({ message: "Missing doctorId, date or consultationType" });
    }

    const slots = await findAvailableTimeSlots(
      doctorId as string,
      new Date(date as string),
      consultationType as string
    );
    res.json({ data: slots });
  } catch (err) {
    res.status(500).json({ message: "Error fetching available time slots" });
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
};
