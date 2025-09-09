import getConnection from "config/connect.mongo";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import MedicalExamination from "models/MedicalExaminations";
import Shift from "models/Shift";
import User from "models/Users";
import WorkSchedule from "models/WorkSchedules";
import Facility from "models/Facility";
import MedicalEquipment from "models/MedicalEquipment";

const getDanhSachBacSiByKhoa = async (khoaId: String) => {
  return await User.find({ departmentId: khoaId })
    .populate("departmentId")
    .populate("positionId");
};

const getDanhSachBenhNhanByChuyenKhoa = async (departmentId: String) => {
  try {
    const records = await MedicalExamination.find({
      departmentId,
    })
      .populate("patientProfileId")
      .populate("patientId", "fullName email phoneNumber")
      .populate("doctorId", "fullName specialty")
      .populate("departmentId", "name")
      .populate({
        path: "prescriptionId",
        populate: {
          path: "items",
          model: "PrescriptionItem",
          populate: {
            path: "medication",
            select: "name unit",
          },
        },
      })
      .populate({
        path: "phieuXetNghiemIds",
        populate: { path: "testItems.laboratoryTestCategoryId" },
      })
      .populate({
        path: "phieuChanDoanHinhAnhIds",
        populate: { path: "imagingOrderList.imagingCategoryId" },
      })
      .sort({ scheduledDate: -1 })
      .lean();

    // Gom nhóm theo patientProfileId
    const grouped = records.reduce((acc, exam) => {
      const patient = exam.patientProfileId as any;
      if (!patient?._id) return acc;

      const id = patient._id.toString();
      if (!acc[id]) {
        acc[id] = {
          patientProfileId: patient._id,
          fullName: patient.fullName,
          phone: patient.phoneNumber,
          email: patient.email,
          address: patient.address,
          soLanDaKham: 1,
          lichKham: [exam],
        };
      } else {
        acc[id].soLanDaKham += 1;
        acc[id].lichKham.push(exam);
      }
      return acc;
    }, {});

    return Object.values(grouped);
  } catch (err) {
    throw new Error(err.message);
  }
};

const createTrangThietBi = async (data) => {
  try {
    const newDevice = new MedicalEquipment(data);
    return await newDevice.save();
  } catch (error) {
    throw error;
  }
};

const getTrangThietBi = async () => {
  try {
    return await MedicalEquipment.find().lean();
  } catch (error) {
    throw error;
  }
};

const createCoSoVatChat = async (data) => {
  try {
    const newCSVC = new Facility(data);
    return await newCSVC.save();
  } catch (error) {
    throw error;
  }
};

const getCoSoVatChat = async () => {
  try {
    return await Facility.find().lean();
  } catch (error) {
    throw error;
  }
};

const updateTrangThietBi = async (id, data) => {
  try {
    return await MedicalEquipment.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    throw error;
  }
};

const huyTrangThietBi = async (id) => {
  try {
    return await MedicalEquipment.findByIdAndUpdate(
      id,
      { trangThai: "HU_HONG" },
      { new: true }
    );
  } catch (error) {
    throw error;
  }
};

const updateCoSoVatChat = async (id, data) => {
  try {
    return await Facility.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    throw error;
  }
};

const cancelCoSoVatChat = async (id) => {
  try {
    return await Facility.findByIdAndUpdate(
      id,
      { trangThai: "NGUNG_HOAT_DONG" },
      { new: true }
    );
  } catch (error) {
    throw error;
  }
};

const getCaLamViec = async () => {
  return await Shift.find().populate("timeSlots");
};

const phanCongMotNgay = async (data: any) => {
  const { doctorId, date, shiftId, examinationType, roomId, timeRanges } = data;

  const normalizedType =
    typeof examinationType === "string"
      ? examinationType.toUpperCase()
      : examinationType;

  if (!["online", "offline"].includes(normalizedType)) {
    throw new Error("Loại khám không hợp lệ (online | offline)");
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

// Service xử lý cả tháng
const phanCongLichLamViecTheoThang = async (assignments: any[]) => {
  if (!assignments || !Array.isArray(assignments)) {
    throw new Error("Payload phải có dạng { assignments: [] }");
  }
  const results = await Promise.all(assignments.map((a) => phanCongMotNgay(a)));
  return results;
};

const getLichLamViecNhanVienTheoTuan = async (weekOffset: number) => {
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

    // Thêm shift vào mỗi slot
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

const copyWorkSchedule = async (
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

    // Tạo ngày tương ứng ở tháng đích
    const targetDate = dayjs(`${targetYear}-${targetMonth}-${dayOfMonth}`);

    // Check nếu đã tồn tại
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

export {
  getDanhSachBacSiByKhoa,
  getDanhSachBenhNhanByChuyenKhoa,
  createTrangThietBi,
  getTrangThietBi,
  createCoSoVatChat,
  getCoSoVatChat,
  updateCoSoVatChat,
  cancelCoSoVatChat,
  updateTrangThietBi,
  huyTrangThietBi,
  getCaLamViec,
  phanCongLichLamViecTheoThang,
  getLichLamViecNhanVienTheoTuan,
  copyWorkSchedule,
};
