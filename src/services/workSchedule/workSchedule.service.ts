import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

import Shift from "models/Shift";
import WorkSchedule from "models/WorkSchedules";
import WorkSlot from "models/WorkSlot";
import { Types } from "mongoose";

// Assign work for one day (1 ca cụ thể)
const assignWorkForOneDay = async (data: any) => {
  const { doctorId, date, shiftId, examinationType, roomId, timeSlotIds } =
    data;

  const normalizedType =
    typeof examinationType === "string"
      ? examinationType.toLowerCase()
      : examinationType;

  if (!["online", "offline"].includes(normalizedType)) {
    throw new Error("Hình thức khám không hợp lệ");
  }

  const shift = await Shift.findById(shiftId).populate("timeSlots").lean();
  if (!shift) throw new Error("Ca làm việc không tồn tại");

  let workSchedule = await WorkSchedule.findOne({ doctorId, date, shiftId });
  if (!workSchedule) {
    workSchedule = await WorkSchedule.create({ doctorId, date, shiftId });
  }

  // Lọc time slots cần assign
  const slotsToAssign = timeSlotIds?.length
    ? shift.timeSlots.filter((ts: any) =>
        timeSlotIds.includes(ts._id.toString())
      )
    : shift.timeSlots;

  for (const ts of slotsToAssign) {
    const exists = await WorkSlot.findOne({
      workScheduleId: workSchedule._id,
      timeSlotId: ts._id,
    });

    if (!exists) {
      await WorkSlot.create({
        workScheduleId: workSchedule._id,
        timeSlotId: ts._id,
        status: "available",
        examinationType: normalizedType,
        roomId: normalizedType === "offline" ? roomId : undefined,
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

const findWeeklyWorkSchedule = async (weekOffset: number) => {
  const startOfWeek = dayjs()
    .add(weekOffset, "week")
    .startOf("isoWeek")
    .toDate();
  const endOfWeek = dayjs().add(weekOffset, "week").endOf("isoWeek").toDate();

  const schedules = await WorkSchedule.find({
    date: { $gte: startOfWeek, $lte: endOfWeek },
  })
    .populate("doctorId", "fullName specialty")
    .populate("shiftId", "name")
    .lean();

  const results = [];
  for (const ws of schedules) {
    const slots = await WorkSlot.find({ workScheduleId: ws._id })
      .populate("timeSlotId", "timeRange start end")
      .populate("roomId", "name")
      .lean();
    results.push({ ...ws, slots });
  }

  return { startOfWeek, endOfWeek, data: results };
};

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
      shiftId: schedule.shiftId,
    });

    if (!targetSchedule) {
      targetSchedule = await WorkSchedule.create({
        doctorId: schedule.doctorId,
        date: targetDate.toDate(),
        shiftId: schedule.shiftId,
      });

      const oldSlots = await WorkSlot.find({ workScheduleId: schedule._id });
      const newSlots = oldSlots
        .filter((s) => s.timeSlotId)
        .map((s: any) => ({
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

const findWorkScheduleByDoctorId = async (doctorId: string) => {
  const schedules = await WorkSchedule.find({ doctorId })
    .populate("shiftId", "name")
    .lean();

  const schedulesWithSlots = await Promise.all(
    schedules.map(async (ws) => {
      const slots = await WorkSlot.find({ workScheduleId: ws._id })
        .populate("timeSlotId", "timeRange start end")
        .populate({
          path: "examinationId",
          select: "patientProfileId status",
          populate: {
            path: "patientProfileId",
            select: "fullName",
          },
        })
        .lean();

      return { ...ws, slots };
    })
  );

  return schedulesWithSlots;
};

const findWorkScheduleByDate = async (doctorId: string, date: Date) => {
  const startOfDay = dayjs(date).startOf("day").toDate();
  const endOfDay = dayjs(date).endOf("day").toDate();

  const schedules = await WorkSchedule.find({
    doctorId,
    date: { $gte: startOfDay, $lte: endOfDay },
  })
    .populate("shiftId", "name")
    .lean();

  return Promise.all(
    schedules.map(async (ws) => {
      const slots = await WorkSlot.find({ workScheduleId: ws._id })
        .populate("timeSlotId", "timeRange start end")
        .lean();
      return { ...ws, slots };
    })
  );
};

const createOrUpdateWorkSchedule = async (workScheduleData: any) => {
  const { doctorId, date, shiftId, slots } = workScheduleData;
  const normalizedDate = dayjs(date).startOf("day").toDate();

  let schedule = await WorkSchedule.findOne({
    doctorId,
    date: normalizedDate,
    shiftId,
  });
  if (!schedule) {
    schedule = await WorkSchedule.create({
      doctorId,
      date: normalizedDate,
      shiftId,
    });
  }

  for (const slot of slots) {
    const exists = await WorkSlot.findOne({
      workScheduleId: schedule._id,
      timeSlotId: slot.timeSlotId,
    });

    if (!exists) {
      await WorkSlot.create({
        workScheduleId: schedule._id,
        shiftId,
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

const findAvailableTimeSlots = async (
  doctorId: string,
  date: Date,
  consultationType: string,
  shiftId?: string
) => {
  const normalizedDate = dayjs(date).startOf("day").toDate();

  const schedule = await WorkSchedule.findOne({
    doctorId,
    date: normalizedDate,
    shiftId,
  }).lean();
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

const checkConflict = async (
  doctorId: Types.ObjectId,
  date: Date,
  shiftId: Types.ObjectId,
  roomId?: Types.ObjectId
) => {
  const normalizedDate = dayjs(date).startOf("day").toDate();

  const conflictSchedules = await WorkSchedule.find({
    doctorId: { $ne: doctorId },
    date: normalizedDate,
    shiftId,
  });

  if (conflictSchedules.length > 0 && roomId) {
    const hasSameRoom = await WorkSlot.exists({
      workScheduleId: { $in: conflictSchedules.map((ws) => ws._id) },
      roomId,
    });

    if (hasSameRoom) {
      throw new Error(
        "Phòng này đã được phân công cho bác sĩ khác trong ca này"
      );
    }
  }
};

const updateWorkSchedule = async (
  scheduleId: string,
  updateData: {
    date?: Date;
    shiftId?: string;
    roomId?: string;
    examinationType?: string;
  }
) => {
  const schedule = await WorkSchedule.findById(scheduleId);
  if (!schedule) throw new Error("Không tìm thấy lịch làm việc");

  const newDate = updateData.date || schedule.date;
  const newShiftId = updateData.shiftId
    ? new Types.ObjectId(updateData.shiftId)
    : (schedule.shiftId as Types.ObjectId);
  const newRoomId = updateData.roomId
    ? new Types.ObjectId(updateData.roomId)
    : undefined;

  // check conflict
  await checkConflict(
    schedule.doctorId as Types.ObjectId,
    newDate,
    newShiftId,
    newRoomId
  );

  // cập nhật lịch
  schedule.date = newDate;
  schedule.shiftId = newShiftId;
  await schedule.save();

  // cập nhật roomId + loại khám cho workSlots
  if (newRoomId || updateData.examinationType) {
    await WorkSlot.updateMany(
      { workScheduleId: schedule._id },
      {
        $set: {
          ...(newRoomId && { roomId: newRoomId }),
          ...(updateData.examinationType && {
            examinationType: updateData.examinationType,
          }),
        },
      }
    );
  }

  return schedule;
};

const findMonthlyWorkSchedules = async (year: number, month: number) => {
  const startDate = dayjs(`${year}-${month}-01`).startOf("month").toDate();
  const endDate = dayjs(startDate).endOf("month").toDate();

  const schedules = await WorkSchedule.find({
    date: { $gte: startDate, $lte: endDate },
  })
    .populate("doctorId", "fullName")
    .populate("shiftId", "name")
    .populate("slots");

  return schedules;
};
export {
  assignMonthlyWorkSchedules,
  findWeeklyWorkSchedule,
  copyWorkScheduleToMonth,
  findWorkScheduleByDoctorId,
  createOrUpdateWorkSchedule,
  findWorkScheduleByDate,
  findAvailableDates,
  findAvailableTimeSlots,
  updateWorkSchedule,
  findMonthlyWorkSchedules,
};
