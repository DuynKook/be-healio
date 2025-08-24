import getConnection from "config/connect.mongo";
import mongoose from "mongoose";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import MedicalExamination from "models/MedicalExaminations";
import PatientProfile from "models/PatientProfile";
import WorkSchedule from "models/WorkSchedules";
import TimeSlot from "models/TimeSlot";
import Role from "models/Roles";
import User from "models/Users";
import PhieuXetNghiem from "models/PhieuXetNghiem";
import PhieuChanDoanHinhAnh from "models/PhieuChanDoanHinhAnh";

// Patient Profiles

const findPatientProfilesByUserID = async (patientId: string) => {
  return await PatientProfile.find({ patientId });
};

const findPatientProfilesById = async (id: string) => {
  return await PatientProfile.findById(id);
};

const createPatientProfile = async (
  patientId: string,
  fullName: string,
  dateOfBirth: Date,
  phoneNumber: string,
  gender: boolean,
  occupation: string,
  identityNumber: string,
  insuranceNumber: string,
  email: string,
  ethnicity: string,
  address: string
) => {
  // 1. Kiểm tra trùng số điện thoại
  const existingPhone = await PatientProfile.findOne({ phoneNumber });
  if (existingPhone) throw new Error("Số điện thoại đã được sử dụng");

  // 2. Kiểm tra trùng email
  const existingEmail = await PatientProfile.findOne({ email });
  if (existingEmail) throw new Error("Email đã được sử dụng");

  // 3. Kiểm tra trùng CCCD/CMND (identityNumber)
  const existingIdentity = await PatientProfile.findOne({ identityNumber });
  if (existingIdentity) throw new Error("CCCD/CMND đã được sử dụng");

  // 4. Nếu có, kiểm tra trùng bảo hiểm y tế (insuranceNumber)
  if (insuranceNumber) {
    const existingInsurance = await PatientProfile.findOne({ insuranceNumber });
    if (existingInsurance) throw new Error("Số bảo hiểm y tế đã được sử dụng");
  }

  // 5. Tạo hồ sơ mới
  const newProfile = await PatientProfile.create({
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
  });

  return newProfile;
};

const updatePatientProfile = async (
  patientId: string,
  fullName?: string,
  dateOfBirth?: Date,
  phoneNumber?: string,
  gender?: boolean,
  occupation?: string,
  identityNumber?: string,
  email?: string,
  ethnicity?: string,
  insuranceNumber?: string,
  address?: {
    province: string;
    district: string;
    ward: string;
    streetDetail: string;
  }
) => {
  const updateData: any = {
    ...(fullName !== undefined && { fullName }),
    ...(dateOfBirth !== undefined && { dateOfBirth }),
    ...(phoneNumber !== undefined && { phoneNumber }),
    ...(gender !== undefined && { gender }),
    ...(occupation !== undefined && { occupation }),
    ...(identityNumber !== undefined && { identityNumber }),
    ...(email !== undefined && { email }),
    ...(ethnicity !== undefined && { ethnicity }),
    ...(insuranceNumber !== undefined && { insuranceNumber }),

    ...(address !== undefined && { address }),
  };

  const updatedProfile = await PatientProfile.findOneAndUpdate(
    { patientId },
    updateData,
    { new: true } // trả về document sau khi cập nhật
  );

  if (!updatedProfile) {
    throw new Error("Không tìm thấy hoặc không cập nhật được hồ sơ bệnh nhân.");
  }

  return updatedProfile;
};

const findMedicalExaminationByPatientID = async (patientId: string) => {
  return await MedicalExamination.find({ patientId })
    .populate(
      "patientProfileId",
      "fullName email phoneNumber dateOfBirth gender address"
    )
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name")
    .populate({
      path: "prescriptionId",
      populate: {
        path: "items",
        populate: {
          path: "medication",
          select: "name unit usage ingredient",
        },
      },
    })
    .populate({
      path: "phieuXetNghiemIds",
      populate: { path: "danhSachXetNghiem.danhMucXetNghiemId" },
    })
    .populate({
      path: "phieuChanDoanHinhAnhIds",
      populate: { path: "danhSachChiDinh.danhMucChanDoanHinhAnhId" },
    })
    .populate({
      path: "scheduledTimeSlot",
      select: "timeRange start end", // lấy chuỗi giờ (timeRange) và thời gian bắt đầu, kết thúc
    })
    .sort({ scheduledDate: -1 })
    .lean();
};

const findMedicalExaminationById = async (id: string) => {
  return await MedicalExamination.findById(id)
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name");
};

// const cancelMedicalExamination = async (id: string, status: string) => {};

//fetch doctor
const getListDoctor = async () => {
  const doctorRole = await Role.findOne({ roleName: "BacSi" });

  if (!doctorRole) {
    throw new Error('Role "BacSi" not found');
  }

  const doctors = await User.find({
    roleId: doctorRole._id,
    status: "active",
  })
    .select("-password")
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");

  return doctors;
};

const createMedicalExamination = async (data: any) => {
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
    amountPaid = 0,
    consultationType,
    departmentId,
    depositType,
  } = data;

  if (!departmentId) {
    throw new Error("Thiếu departmentId trong payload");
  }

  const parsedDate = new Date(`${scheduledDate}T00:00:00.000Z`);
  if (isNaN(parsedDate.getTime())) {
    throw new Error("Ngày khám không hợp lệ");
  }

  // Tính số thứ tự (lấy số lớn nhất trong ngày & bác sĩ)
  const currentMax = await MedicalExamination.findOne({
    doctorId,
    scheduledDate: parsedDate,
  }).sort({ queueNumber: -1 });

  const newQueueNumber = (currentMax?.queueNumber || 0) + 1;

  const newExam = await MedicalExamination.create({
    patientProfileId,
    patientId,
    doctorId,
    scheduledDate: parsedDate,
    scheduledTimeSlot,
    reasonForVisit,
    paymentMethod: paymentMethod?.toLowerCase(),
    paymentStatus: paymentStatus,
    price,
    giaKhamSauGiamBHYT,
    amountPaid,
    consultationType,
    departmentId,
    queueNumber: newQueueNumber,
    depositType: depositType,
  });

  return newExam;
};

const updatePaymentStatus = async (id: string, status: string) => {
  const validStatuses = ["pending", "partial", "paid", "refunded", "failed", "cancelled"];
  if (!validStatuses.includes(status)) {
    throw new Error("Trạng thái thanh toán không hợp lệ");
  }
  const result = await MedicalExamination.updateOne(
    { _id: id },
    { paymentStatus: status }
  );
  if (result.modifiedCount === 0) {
    throw new Error("Cập nhật trạng thái thanh toán không thành công");
  }
  return result;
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

const updateMedicalExamination = async (
  examinationId: string,
  doctorId: string,
  departmentId: string,
  scheduledDate: string,
  scheduledTimeSlot: string, // Chuỗi giờ kiểu "09:00-09:30"
  reasonForVisit: string,
  consultationType: string
) => {
  const parsedDate = new Date(`${scheduledDate}T00:00:00.000Z`);
  if (isNaN(parsedDate.getTime())) {
    throw new Error("Ngày khám không hợp lệ");
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    // 1. Lấy timeSlotId mới từ chuỗi giờ
    const timeSlotDoc = await TimeSlot.findOne({
      timeRange: scheduledTimeSlot.trim(),
    });
    if (!timeSlotDoc) {
      throw new Error(`Khung giờ không hợp lệ: ${scheduledTimeSlot}`);
    }
    const timeSlotId = timeSlotDoc._id;

    // 2. Lấy phiếu khám cũ
    const oldExam = await MedicalExamination.findById(examinationId).session(
      session
    );
    if (!oldExam) {
      throw new Error("Không tìm thấy phiếu khám");
    }

    // 3. Kiểm tra hạn sửa 12 giờ
    if (oldExam.scheduledDate) {
      const deadline = new Date(oldExam.scheduledDate);
      deadline.setHours(deadline.getHours() - 12);
      if (new Date() > deadline) {
        throw new Error(
          "Không thể sửa phiếu khám vì đã quá hạn 12 giờ trước giờ khám"
        );
      }
    }

    // 4. Xác định ObjectId slot cũ
    let oldTimeSlotId: mongoose.Types.ObjectId | null = null;
    if (typeof oldExam.scheduledTimeSlot === "string") {
      const oldTimeSlotDoc = await TimeSlot.findOne({
        timeRange: oldExam.scheduledTimeSlot,
      });
      if (oldTimeSlotDoc) {
        oldTimeSlotId = oldTimeSlotDoc._id;
      }
    } else {
      oldTimeSlotId = oldExam.scheduledTimeSlot as mongoose.Types.ObjectId;
    }

    // 5. Giải phóng slot cũ
    if (oldTimeSlotId) {
      const oldDate = new Date(oldExam.scheduledDate);
      oldDate.setHours(0, 0, 0, 0);
      await WorkSchedule.updateOne(
        {
          doctorId: oldExam.doctorId,
          date: oldDate,
          "slots.timeSlotId": oldTimeSlotId,
        },
        { $set: { "slots.$.status": "available" } },
        { session }
      );
    }

    // 6. Đặt slot mới
    const res = await WorkSchedule.updateOne(
      {
        doctorId,
        date: parsedDate,
        "slots.timeSlotId": timeSlotId,
        "slots.status": "available",
      },
      { $set: { "slots.$.status": "booked" } },
      { session }
    );

    if (res.modifiedCount === 0) {
      throw new Error("Slot mới không còn trống hoặc không hợp lệ");
    }

    // 7. Cập nhật phiếu khám (lưu chuỗi giờ, không lưu ObjectId)
    const updatedExam = await MedicalExamination.findByIdAndUpdate(
      examinationId,
      {
        doctorId,
        departmentId,
        scheduledDate: parsedDate,
        scheduledTimeSlot, // lưu lại chuỗi giờ
        reasonForVisit,
        consultationType,
      },
      { new: true, session }
    );

    await session.commitTransaction();
    return updatedExam;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const cancelMedicalExamination = async (examId: string) => {
  // 1. Kiểm tra id hợp lệ
  if (!mongoose.Types.ObjectId.isValid(examId)) {
    throw new Error("Invalid medical examination id");
  }

  // 2. Tìm phiếu khám
  const exam = await MedicalExamination.findById(examId);
  if (!exam) {
    throw new Error("Medical examination not found");
  }

  // 3. Kiểm tra hạn hủy: phải hủy trước 12 giờ so với giờ khám
  if (exam.scheduledDate) {
    const deadline = new Date(exam.scheduledDate);
    deadline.setHours(deadline.getHours() - 12);

    if (new Date() > deadline) {
      throw new Error(
        "Không thể hủy phiếu khám vì đã quá hạn 12 giờ trước giờ khám"
      );
    }
  }

  // 4. Cập nhật trạng thái phiếu khám
  exam.status = "cancelled";
  await exam.save();

  // 5. Cập nhật lại trạng thái lịch làm việc của bác sĩ (mở slot ra nếu có)
  if (exam.doctorId && exam.scheduledDate && exam.scheduledTimeSlot) {
    const workSchedule = await WorkSchedule.findOne({
      doctorId: exam.doctorId,
      date: exam.scheduledDate,
    });

    if (workSchedule) {
      const slot = workSchedule.slots.find(
        (s) => s.timeSlotId?.toString() === exam.scheduledTimeSlot.toString()
      );

      if (slot && slot.status === "booked") {
        slot.status = "available";
        slot.examinationIds = slot.examinationIds.filter(
          (id) => id.toString() !== examId.toString()
        );
        await workSchedule.save();
      }
    }
  }

  return exam;
};

const fetchTestsByMedicalExamination = async (medicalExaminationId: string) => {
  if (!medicalExaminationId) throw new Error("medicalExaminationId bắt buộc");

  return PhieuXetNghiem.find({ medicalExaminationId })
    .populate("benhNhanId", "fullName dateOfBirth address")
    .populate("bacSiChiDinhId", "fullName")
    .populate("danhSachXetNghiem.danhMucXetNghiemId", "tenXetNghiem")
    .sort({ ngayChiDinh: -1 });
};

export {
  findMedicalExaminationByPatientID,
  findPatientProfilesByUserID,
  findPatientProfilesById,
  createPatientProfile,
  updatePatientProfile,
  getListDoctor,
  createMedicalExamination,
  updatePaymentStatus,
  findMedicalExaminationById,
  findAvailableDates,
  findAvailableTimeSlots,
  updateMedicalExamination,
  cancelMedicalExamination,
  fetchTestsByMedicalExamination,
};
