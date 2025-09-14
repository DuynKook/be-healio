import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

import Shift from "models/Shift";
import WorkSchedule from "models/WorkSchedules";
import WorkSlot from "models/WorkSlot";

// ================== ASSIGN ==================

// Assign work slots for a single day
const assignWorkForOneDay = async (data: any) => {
  const { doctorId, date, shiftId, examinationType, roomId, timeRanges } = data;

  const normalizedType =
    typeof examinationType === "string"
      ? examinationType.toLowerCase()
      : examinationType;

  if (!["online", "offline"].includes(normalizedType)) {
    throw new Error("Hình thức khám không hợp lệ");
  }

  const shift = await Shift.findById(shiftId).populate("timeSlots").lean();
  if (!shift) throw new Error("Ca làm việc không tồn tại");

  // Tìm hoặc tạo workSchedule
  let workSchedule = await WorkSchedule.findOne({ doctorId, date });
  if (!workSchedule) {
    workSchedule = await WorkSchedule.create({ doctorId, date });
  }

  // Lọc time slots cần assign
  const slotsToAssign = timeRanges?.length
    ? shift.timeSlots.filter((ts: any) => timeRanges.includes(ts.timeRange))
    : shift.timeSlots;

  for (const ts of slotsToAssign) {
    const exists = await WorkSlot.findOne({
      workScheduleId: workSchedule._id,
      timeSlotId: ts._id,
      examinationType: normalizedType,
      ...(normalizedType === "offline" ? { roomId } : {}),
    });

    if (!exists) {
      await WorkSlot.create({
        workScheduleId: workSchedule._id,
        timeSlotId: ts._id,
        status: "available",
        examinationType: normalizedType,
        ...(normalizedType === "offline" ? { roomId } : {}),
      });
    }
  }

  return workSchedule;
};

// Assign work schedules for a month
const assignMonthlyWorkSchedules = async (assignments: any[]) => {
  if (!assignments || !Array.isArray(assignments)) {
    throw new Error("Dữ liệu phân công không hợp lệ");
  }
  const results = await Promise.all(
    assignments.map((a) => assignWorkForOneDay(a))
  );
  return results;
};

// ================== QUERY ==================

// Get employee work schedule by week
const getWeeklyWorkSchedule = async (weekOffset: number) => {
  const startOfWeek = dayjs()
    .add(weekOffset, "week")
    .startOf("isoWeek")
    .toDate();
  const endOfWeek = dayjs().add(weekOffset, "week").endOf("isoWeek").toDate();

  const schedules = await WorkSchedule.find({
    date: { $gte: startOfWeek, $lte: endOfWeek },
  })
    .populate("doctorId", "fullName specialty")
    .lean();

  const results = [];
  for (const ws of schedules) {
    const slots = await WorkSlot.find({ workScheduleId: ws._id })
      .populate("timeSlotId")
      .populate("roomId")
      .lean();
    results.push({ ...ws, slots });
  }

  return { startOfWeek, endOfWeek, data: results };
};

// Copy work schedule from one month to another
const copyWorkScheduleToMonth = async (
  sourceYear: number,
  sourceMonth: number,
  targetYear: number,
  targetMonth: number
) => {
  const startOfSource = dayjs(`${sourceYear}-${sourceMonth}-01`)
    .startOf("month")
    .toDate();
  const endOfSource = dayjs(`${sourceYear}-${sourceMonth}-01`)
    .endOf("month")
    .toDate();

  const schedules = await WorkSchedule.find({
    date: { $gte: startOfSource, $lte: endOfSource },
  });

  let copiedCount = 0;

  for (const schedule of schedules) {
    const dayOfMonth = dayjs(schedule.date).date();
    const targetDate = dayjs(`${targetYear}-${targetMonth}-${dayOfMonth}`);

    let targetSchedule = await WorkSchedule.findOne({
      doctorId: schedule.doctorId,
      date: {
        $gte: targetDate.startOf("day").toDate(),
        $lte: targetDate.endOf("day").toDate(),
      },
    });

    if (!targetSchedule) {
      targetSchedule = await WorkSchedule.create({
        doctorId: schedule.doctorId,
        date: targetDate.toDate(),
      });

      const oldSlots = await WorkSlot.find({ workScheduleId: schedule._id });
      const newSlots = oldSlots.map((s: any) => ({
        workScheduleId: targetSchedule._id,
        timeSlotId: s.timeSlotId,
        status: "available",
        examinationType: s.examinationType,
        roomId: s.roomId,
      }));
      await WorkSlot.insertMany(newSlots);
      copiedCount++;
    }
  }

  return copiedCount;
};

// Find work schedule by doctor ID
const findWorkScheduleByDoctorId = async (doctorId: string) => {
  const schedules = await WorkSchedule.find({ doctorId }).lean();
  return Promise.all(
    schedules.map(async (ws) => {
      const slots = await WorkSlot.find({ workScheduleId: ws._id })
        .populate("timeSlotId", "timeRange start end")
        .populate({
          path: "examinationId",
          select: "patientProfileId status",
          populate: {
            path: "patientProfileId",
            select: "fullName",
            model: "PatientProfile",
          },
        })
        .lean();
      return { ...ws, slots };
    })
  );
};

// Find work schedule by doctor ID and date
const findWorkScheduleByDate = async (doctorId: string, date: Date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const schedule = await WorkSchedule.findOne({
    doctorId,
    date: { $gte: startOfDay, $lte: endOfDay },
  }).lean();

  if (!schedule) return null;

  const slots = await WorkSlot.find({ workScheduleId: schedule._id })
    .populate("timeSlotId", "timeRange start end")
    .lean();

  return { ...schedule, slots };
};

// Create or update a work schedule
const createOrUpdateWorkSchedule = async (workScheduleData: any) => {
  const { doctorId, date, slots } = workScheduleData;
  const normalizedDate = new Date(date);

  let schedule = await WorkSchedule.findOne({ doctorId, date: normalizedDate });
  if (!schedule) {
    schedule = await WorkSchedule.create({ doctorId, date: normalizedDate });
  }

  for (const slot of slots) {
    const exists = await WorkSlot.findOne({
      workScheduleId: schedule._id,
      timeSlotId: slot.timeSlotId,
      examinationType: slot.examinationType,
    });

    if (!exists) {
      await WorkSlot.create({
        workScheduleId: schedule._id,
        ...slot,
        status: "available",
      });
    }
  }

  return schedule;
};

// Find available dates
const findAvailableDates = async (
  doctorId: string,
  consultationType: string
) => {
  const schedules = await WorkSchedule.find({ doctorId }).lean();
  const result: string[] = [];

  for (const ws of schedules) {
    const hasAvailable = await WorkSlot.exists({
      workScheduleId: ws._id,
      examinationType: consultationType,
      status: "available",
    });
    if (hasAvailable) {
      result.push(ws.date.toISOString().split("T")[0]);
    }
  }
  return result;
};

// Find available time slots
const findAvailableTimeSlots = async (
  doctorId: string,
  date: Date,
  consultationType: string
) => {
  const schedule = await WorkSchedule.findOne({ doctorId, date }).lean();
  if (!schedule) return [];

  const slots = await WorkSlot.find({
    workScheduleId: schedule._id,
    examinationType: consultationType,
    status: "available",
  })
    .populate("timeSlotId", "timeRange start end")
    .lean();

  return slots.map((slot) => {
    const ts: any = slot.timeSlotId;
    return { time: ts?.timeRange, start: ts?.start, end: ts?.end };
  });
};

export {
  assignMonthlyWorkSchedules,
  getWeeklyWorkSchedule,
  copyWorkScheduleToMonth,
  findWorkScheduleByDoctorId,
  createOrUpdateWorkSchedule,
  findWorkScheduleByDate,
  findAvailableDates,
  findAvailableTimeSlots,
};
