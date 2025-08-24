import getConnection from "config/connect.mongo";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import CoSoVatChat from "models/CoSoVatChat";
import MedicalExamination from "models/MedicalExaminations";
import Shift from "models/Shift";
import TrangThietBi from "models/TrangthietBi";
import User from "models/Users";
import WorkSchedule from "models/WorkSchedules";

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
      .populate("phieuXetNghiemIds")
      .populate("phieuChanDoanHinhAnhIds")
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
    const newDevice = new TrangThietBi(data);
    return await newDevice.save();
  } catch (error) {
    throw error;
  }
};

const getTrangThietBi = async () => {
  try {
    return await TrangThietBi.find().lean();
  } catch (error) {
    throw error;
  }
};

const createCoSoVatChat = async (data) => {
  try {
    const newCSVC = new CoSoVatChat(data);
    return await newCSVC.save();
  } catch (error) {
    throw error;
  }
};

const getCoSoVatChat = async () => {
  try {
    return await CoSoVatChat.find().lean();
  } catch (error) {
    throw error;
  }
};

const updateTrangThietBi = async (id, data) => {
  try {
    return await TrangThietBi.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    throw error;
  }
};

const huyTrangThietBi = async (id) => {
  try {
    return await TrangThietBi.findByIdAndUpdate(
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
    return await CoSoVatChat.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    throw error;
  }
};

const cancelCoSoVatChat = async (id) => {
  try {
    return await CoSoVatChat.findByIdAndUpdate(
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

const phanCongLichLamViec = async (data) => {
  try {
    const { doctorId, date, shiftId, examinationType, roomId, timeRanges } =
      data;

    // Chuẩn hóa loại khám
    const normalizedType =
      typeof examinationType === "string"
        ? examinationType.toUpperCase()
        : examinationType;

    if (!["ONLINE", "OFFLINE"].includes(normalizedType)) {
      throw new Error("Loại khám không hợp lệ (ONLINE | OFFLINE)");
    }

    // Lấy ca làm việc
    const shift = await Shift.findById(shiftId).populate("timeSlots").lean();
    if (!shift) throw new Error("Ca làm việc không tồn tại");

    const slotsToAssign = (
      timeRanges?.length
        ? shift.timeSlots.filter((ts: any) => timeRanges.includes(ts.timeRange))
        : shift.timeSlots
    ).map((ts: any) => ({
      timeSlotId: ts._id,
      status: "available" as const,
      examinationType: normalizedType as "ONLINE" | "OFFLINE",
      ...(normalizedType === "OFFLINE" ? { roomId } : {}),
      examinationIds: [],
    }));

    // Tìm WorkSchedule theo bác sĩ + ngày
    let workSchedule = await WorkSchedule.findOne({ doctorId, date });

    if (!workSchedule) {
      // Chưa có thì tạo mới
      workSchedule = new WorkSchedule({
        doctorId,
        date,
        slots: slotsToAssign,
      });
    } else {
      // Nếu đã có thì merge slots mới vào, tránh duplicate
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
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : String(error));
  }
};

const getLichLamViecNhanVien = async () => {
  try {
    return await WorkSchedule.find();
  } catch (error) {
    throw error;
  }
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
  phanCongLichLamViec,
};
