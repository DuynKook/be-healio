import getConnection from "config/connect.mongo";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import Shift from "models/Shift";
import WorkSchedule from "models/WorkSchedules";

// Assign work slots for a single day
const assignWorkForOneDay = async (data: any) => {
  const { doctorId, date, shiftId, examinationType, roomId, timeRanges } = data;

  const normalizedType =
    typeof examinationType === "string"
      ? examinationType.toLowerCase()
      : examinationType;

  if (!["online", "offline"].includes(normalizedType)) {
    throw new Error("Hinh thức khám không hợp lệ");
  }

  const shift = await Shift.findById(shiftId).populate("timeSlots").lean();
  if (!shift) throw new Error("Ca làm việc không tồn tại");

  const slotsToAssign = (
    timeRanges?.length
      ? shift.timeSlots.filter((ts: any) => timeRanges.includes(ts.timeRange))
      : shift.timeSlots
  ).map((ts: any) => ({
    timeSlotId: ts._id,
    status: "available" as const,
    examinationType: normalizedType,
    ...(normalizedType === "offline" ? { roomId } : {}),
    examinationIds: [],
  }));

  let workSchedule = await WorkSchedule.findOne({ doctorId, date });
  if (!workSchedule) {
    workSchedule = new WorkSchedule({ doctorId, date, slots: slotsToAssign });
  } else {
    slotsToAssign.forEach((s) => {
      const exists = workSchedule.slots.some(
        (ws) =>
          ws.timeSlotId.toString() === s.timeSlotId.toString() &&
          ws.examinationType === s.examinationType &&
          (ws.roomId ? ws.roomId.toString() : null) ===
            (s.roomId ? s.roomId.toString() : null)
      );
      if (!exists) {
        workSchedule.slots.push(s);
      }
    });
  }

  await workSchedule.save();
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

// Get employee work schedule by week
const getWeeklyWorkSchedule = async (weekOffset: number) => {
  try {
    const startOfWeek = dayjs()
      .add(weekOffset, "week")
      .startOf("isoWeek")
      .toDate();
    const endOfWeek = dayjs().add(weekOffset, "week").endOf("isoWeek").toDate();

    const data = await WorkSchedule.find({
      date: { $gte: startOfWeek, $lte: endOfWeek },
    })
      .populate("doctorId", "fullName specialty")
      .populate({
        path: "slots.timeSlotId",
        model: "TimeSlot",
      })
      .populate("slots.roomId")
      .lean();

    const allShifts = await Shift.find().populate("timeSlots").lean();

    const dataWithShifts = data.map((ws) => {
      const newSlots = ws.slots.map((slot) => {
        const shift = allShifts.find((s) =>
          s.timeSlots.some(
            (ts) => ts._id.toString() === slot.timeSlotId._id.toString()
          )
        );
        return {
          ...slot,
          shift: shift ? { _id: shift._id, name: shift.name } : null,
        };
      });
      return { ...ws, slots: newSlots };
    });

    return { startOfWeek, endOfWeek, data: dataWithShifts };
  } catch (error) {
    throw error;
  }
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

  const newSchedules = [];

  for (const schedule of schedules) {
    const dayOfMonth = dayjs(schedule.date).date();
    const targetDate = dayjs(`${targetYear}-${targetMonth}-${dayOfMonth}`);
    const exists = await WorkSchedule.findOne({
      doctorId: schedule.doctorId,
      date: {
        $gte: targetDate.startOf("day").toDate(),
        $lte: targetDate.endOf("day").toDate(),
      },
    });
    if (exists) continue;

    newSchedules.push({
      doctorId: schedule.doctorId,
      date: targetDate.toDate(),
      slots: schedule.slots.map((s: any) => ({
        timeSlotId: s.timeSlotId,
        status: "available",
        examinationType: s.examinationType,
        roomId: s.roomId,
        examinationIds: [],
      })),
    });
  }

  if (newSchedules.length > 0) {
    await WorkSchedule.insertMany(newSchedules);
  }

  return newSchedules.length;
};

// Find work schedule by doctor ID
const findWorkScheduleByDoctorId = async (doctorId: string) => {
  return await WorkSchedule.find({ doctorId })
    .populate({
      path: "slots.timeSlotId",
      select: "timeRange start end",
    })
    .populate({
      path: "slots.examinationIds",
      select: "patientProfileId status",
      populate: {
        path: "patientProfileId",
        select: "fullName",
        model: "PatientProfile",
      },
    })
    .lean();
};

// Find work schedule by doctor ID and date
const findWorkScheduleByDate = async (doctorId: string, date: Date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return await WorkSchedule.find({
    doctorId: doctorId,
    date: { $gte: startOfDay, $lte: endOfDay },
  });
};

// Find work schedule by doctor ID and examination type
const findWorkScheduleByDoctorIdAndType = async (
  doctorId: string,
  examinationType: string
) => {
  return await WorkSchedule.find({
    doctorId: doctorId,
    "slots.examinationType": examinationType,
  })
    .select("slots.$")
    .lean();
};

// Create or update a work schedule
const createOrUpdateWorkSchedule = async (workScheduleData: any) => {
  const { doctorId, date, slots } = workScheduleData;
  const normalizedDate = new Date(date);

  const currentType = slots[0]?.examinationType;
  if (!currentType) throw new Error("Hình thức khám không hợp lệ");

  let schedule = await WorkSchedule.findOne({ doctorId, date: normalizedDate });

  const incomingSlotKeys = new Set(
    slots.map((s: any) => `${s.timeSlotId}-${s.examinationType}`)
  );

  if (!schedule) {
    return await WorkSchedule.create({
      doctorId,
      date: normalizedDate,
      slots,
    });
  }

  const otherTypeSlots = schedule.slots.filter(
    (s) => s.examinationType !== currentType
  );

  const sameTypeSlots = schedule.slots.filter(
    (s) => s.examinationType === currentType
  );

  const existingKeys = new Set(
    sameTypeSlots.map((s) => `${s.timeSlotId}-${s.examinationType}`)
  );

  const keepSlots = sameTypeSlots.filter((s) =>
    incomingSlotKeys.has(`${s.timeSlotId}-${s.examinationType}`)
  );

  const newSlots = slots.filter(
    (s: any) => !existingKeys.has(`${s.timeSlotId}-${s.examinationType}`)
  );

  schedule.slots = [...otherTypeSlots, ...keepSlots, ...newSlots];

  await schedule.save();
  return schedule;
};

const findAvailableDates = async (
  doctorId: string,
  consultationType: string
) => {
  const schedules = await WorkSchedule.find({
    doctorId,
    "slots.examinationType": consultationType, // Lọc ngay từ DB
    "slots.status": "available", // Chỉ lấy slot còn trống
  })
    .select("date")
    .lean();

  return schedules.map((s) => s.date.toISOString().split("T")[0]);
};

const findAvailableTimeSlots = async (
  doctorId: string,
  date: Date,
  consultationType: string
) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const schedules = await WorkSchedule.find({
    doctorId,
    date: { $gte: startOfDay, $lte: endOfDay },
  })
    .populate({
      path: "slots.timeSlotId",
      select: "timeRange start end",
    })
    .populate({
      path: "slots.examinationIds",
      select: "status consultationType",
      model: "MedicalExamination",
    })
    .lean();

  const availableSlots = schedules.flatMap((s) =>
    s.slots
      .filter(
        (slot) =>
          slot.examinationType === consultationType &&
          !((slot.examinationIds as any) || []).some(
            (e: any) =>
              e.status === "confirmed" &&
              e.consultationType !== consultationType
          )
      )
      .map((slot) => {
        const ts = slot.timeSlotId as any;
        return {
          time: ts?.timeRange,
          start: ts?.start,
          end: ts?.end,
        };
      })
  );

  return availableSlots;
};

export {
  assignMonthlyWorkSchedules,
  getWeeklyWorkSchedule,
  copyWorkScheduleToMonth,
  findWorkScheduleByDoctorId,
  findWorkScheduleByDoctorIdAndType,
  createOrUpdateWorkSchedule,
  findWorkScheduleByDate,
  findAvailableDates,
  findAvailableTimeSlots,
};
