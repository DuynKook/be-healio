import getConnection from "config/connect.mongo";
import mongoose from "mongoose";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import PatientProfile from "models/PatientProfile";

// Patient Profiles
const findPatientProfilesByUserID = async (patientId: string) => {
  return await PatientProfile.find({ patientId });
};

const findPatientProfilesById = async (id: string) => {
  return await PatientProfile.findById(id);
};

const addNewPatientProfile = async (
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

const modifyPatientProfile = async (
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


// lấy bệnh nhân - quản lý nhân sự
const fetchAllPatients = async () => {
  return await PatientProfile.find()
    .populate("patientId", "name email") // lấy thông tin cơ bản của user
    .lean();
};

export {
  findPatientProfilesByUserID,
  findPatientProfilesById,
  addNewPatientProfile,
  modifyPatientProfile,
  fetchAllPatients,
};
