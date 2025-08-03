import getConnection from "config/connect.mongo";
import mongoose from "mongoose";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import MedicalExamination from "models/MedicalExaminations";
import PatientProfile from "models/PatientProfile";
import Role from "models/Roles";
import User from "models/Users";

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
  email: string,
  ethnicity: string,
  address: string
) => {
  const newProfile = await PatientProfile.create({
    patientId,
    fullName,
    dateOfBirth,
    phoneNumber,
    gender,
    occupation,
    identityNumber,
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
  address?: string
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
      model: "Prescription",
      populate: {
        path: "items",
        // populate: {
        //   path: "medication",
        //   select: "name unit usage ingredient",
        // },
      },
    })
    .lean();
};

const findMedicalExaminationById = async (id: string) => {
  return await MedicalExamination.findById(id)
    .populate("patientProfileId")
    .populate("doctorId", "fullName email")
    .populate("departmentId", "name");
};

const cancelMedicalExamination = async (id: string, status: string) => {};

//fetch doctor
const getListDoctor = async () => {
  const doctorRole = await Role.findOne({ roleName: "DOCTOR" });

  if (!doctorRole) {
    throw new Error('Role "doctor" not found');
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
    paymentStatus: paymentStatus || "pending",
    price,
    amountPaid,
    consultationType,
    departmentId,
    queueNumber: newQueueNumber,
    depositType: depositType,
  });

  return newExam;
};

const updatePaymentStatus = async (id: string, status: string) => {
  const validStatuses = ["pending", "paid", "cancelled"];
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

export {
  findMedicalExaminationByPatientID,
  cancelMedicalExamination,
  findPatientProfilesByUserID,
  findPatientProfilesById,
  createPatientProfile,
  updatePatientProfile,
  getListDoctor,
  createMedicalExamination,
  updatePaymentStatus,
  findMedicalExaminationById,
};
