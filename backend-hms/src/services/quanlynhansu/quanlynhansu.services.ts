import getConnection from "config/connect.mongo";
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import MedicalSpecialty from "models/MedicalSpecialty";
import Position from "models/Position";
import Role from "models/Roles";
import User from "models/Users";
import PatientProfile from "models/PatientProfile";
import MedicalExamination from "models/MedicalExaminations";
// import { sendWelcomeEmailNhanSu } from "services/email/email.services";

const getListDepartment = async () => {
  return await MedicalSpecialty.find().lean();
};

// Thêm chuyên khoa
const createDepartment = async (data: {
  name: string;
  image?: string;
  description?: string;
}) => {
  const department = new MedicalSpecialty(data);
  return await department.save();
};

// Sửa chuyên khoa
const updateDepartment = async (
  id: string,
  data: {
    name?: string;
    image?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  return await MedicalSpecialty.findByIdAndUpdate(id, data, { new: true });
};

//cập nhật trạng thái chuyên khoa
const capNhatTrangThaiChuyenKhoa = async (id: string) => {
  // Kiểm tra bác sĩ trong khoa
  const doctorCount = await User.countDocuments({
    departmentId: id,
    status: "active",
  });

  if (doctorCount > 0) {
    throw new Error(
      "Không thể xóa! Trong chuyên khoa này vẫn còn bác sĩ hoạt động."
    );
  }

  return await MedicalSpecialty.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

const getListPosition = async () => {
  return await Position.find().lean();
};

const createPosition = async (data: { name: string; description?: string }) => {
  const position = new Position(data);
  return await position.save();
};

const updatePosition = async (
  id: string,
  data: {
    name?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  return await Position.findByIdAndUpdate(id, data, { new: true });
};

//cập nhật trạng thái chức vụ
const capNhatTrangThaiChucVu = async (id: string) => {
  // Kiểm tra bác sĩ trong khoa
  const doctorCount = await User.countDocuments({
    positionId: id,
    status: "active",
  });

  if (doctorCount > 0) {
    throw new Error(
      "Không thể xóa! Trong chức vụ này vẫn còn bác sĩ hoạt động."
    );
  }

  return await Position.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

// Lấy vai trò
const layVaiTro = async () => {
  return await Role.find().lean();
};

// Thêm vai trò
const themVaiTro = async (data: { roleName: string; description?: string }) => {
  const role = new Role(data);
  return await role.save();
};

// Sửa vai trò
const capNhatVaiTro = async (
  id: string,
  data: {
    roleName?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  return await Role.findByIdAndUpdate(id, data, { new: true });
};

//cập nhật trạng thái  vai trò
const capNhatTrangThaiVaiTro = async (id: string) => {
  // Kiểm tra bác sĩ
  const doctorCount = await User.countDocuments({
    roleId: id,
    status: "active",
  });

  if (doctorCount > 0) {
    throw new Error(
      "Không thể xóa! Trong vai trò này vẫn còn bác sĩ hoạt động."
    );
  }

  return await Role.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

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

const getAllNhanSu = async () => {
  const users = await User.find({})
    .select("-password") // không trả về password
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");

  return users;
};

const addNhanSu = async (
  fullName: string,
  email: string,
  phone: string,
  roleId: string,
  accountType: string = "SYSTEM",
  address?: string,
  dateOfBirth?: Date,
  gender?: boolean,
  avatar?: string,
  departmentId?: string[],
  positionId?: string[],
  description?: string
) => {
  // Kiểm tra email
  const existingEmail = await User.findOne({ email });
  if (existingEmail) throw new Error("Email đã được sử dụng.");

  // Kiểm tra số điện thoại
  const existingPhone = await User.findOne({ phone });
  if (existingPhone) throw new Error("Số điện thoại đã được sử dụng.");

  //Tìm vai trò
  const role = await Role.findById(roleId);
  if (!role || role.status !== "active") {
    throw new Error(`Không tìm thấy vai trò: ${roleId}`);
  }

  // Nếu là Bác sĩ hoặc Trưởng khoa → bắt buộc có departmentId & positionId
  if (["BacSi", "TruongKhoa"].includes(role.roleName)) {
    if (!departmentId || departmentId.length === 0) {
      throw new Error(`${role.roleName} phải có phòng ban (departmentId).`);
    }
    if (!positionId || positionId.length === 0) {
      throw new Error(`${role.roleName} phải có chức vụ (positionId).`);
    }
  }

  // Tạo tài khoản mới
  await User.create({
    fullName,
    email,
    phone,
    roleId: role._id,
    accountType: accountType?.toUpperCase() || "SYSTEM",
    address: address || "",
    dateOfBirth: dateOfBirth || null,
    gender,
    avatar: avatar || null,
    departmentId,
    positionId,
    description,
    status: "not_created",
  });
};

// Admin cập nhật User
const updateNhanSu = async (
  id: string,
  data: {
    fullName?: string;
    gender?: boolean;
    dateOfBirth?: Date;
    phone?: string;
    email?: string;
    address?: string;
    avatar?: string | null;
    positionId?: string[];
    departmentId?: string[];
    roleId?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Không tìm thấy người dùng");

  // Kiểm tra email trùng
  if (data.email && data.email !== user.email) {
    const existingEmail = await User.findOne({ email: data.email });
    if (existingEmail && existingEmail._id.toString() !== id)
      throw new Error("Email đã được sử dụng.");
  }

  // Kiểm tra sđt trùng
  if (data.phone && data.phone !== user.phone) {
    const existingPhone = await User.findOne({ phone: data.phone });
    if (existingPhone && existingPhone._id.toString() !== id)
      throw new Error("Số điện thoại đã được sử dụng.");
  }

  // Nếu cập nhật role
  let updatedRoleId = user.roleId;
  if (data.roleId && data.roleId !== user.roleId?.toString()) {
    const role = await Role.findById(data.roleId);
    if (!role || role.status !== "active") {
      throw new Error("Vai trò không hợp lệ hoặc đã bị vô hiệu hóa.");
    }
    updatedRoleId = role._id;
  }

  // Nếu là bác sĩ thì cần có phòng ban, chức vụ
  const roleDoc = await Role.findById(updatedRoleId);
  if (roleDoc?.roleName === "BacSi") {
    if (!data.departmentId || data.departmentId.length === 0) {
      throw new Error("Bác sĩ phải có phòng ban.");
    }
    if (!data.positionId || data.positionId.length === 0) {
      throw new Error("Bác sĩ phải có chức vụ.");
    }
  }

  // Gộp dữ liệu để update, convert sang ObjectId nếu cần
  const updateData: any = {};
  if (data.fullName) updateData.fullName = data.fullName;
  if (data.email) updateData.email = data.email;
  if (data.phone) updateData.phone = data.phone;
  if (data.address) updateData.address = data.address;
  if (data.avatar !== undefined) updateData.avatar = data.avatar;
  if (data.gender !== undefined) updateData.gender = data.gender;
  if (data.dateOfBirth) updateData.dateOfBirth = data.dateOfBirth;
  if (data.description) updateData.description = data.description;
  if (data.status) updateData.status = data.status;
  if (data.departmentId) {
    updateData.departmentId = data.departmentId.map(
      (id) => new mongoose.Types.ObjectId(id)
    );
  }
  if (data.positionId) {
    updateData.positionId = data.positionId.map(
      (id) => new mongoose.Types.ObjectId(id)
    );
  }
  if (data.roleId) {
    updateData.roleId = updatedRoleId;
  }

  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true,
  });
  if (!updatedUser) throw new Error("Cập nhật không thành công");

  return updatedUser;
};

const capNhatTrangThaiNhanSu = async (id: string) => {
  // tìm user theo id
  const user = await User.findById(id);
  if (!user) {
    throw new Error("Không tìm thấy nhân sự");
  }

  // update status thành inactive
  const updatedUser = await User.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );

  return updatedUser;
};

const getListRole = async () => {
  return await Role.find().lean();
};

const searchUser = async (keyword: string) => {
  return await User.find({
    $or: [
      { fullName: { $regex: keyword, $options: "i" } },
      { email: { $regex: keyword, $options: "i" } },
      { phone: { $regex: keyword, $options: "i" } },
    ],
  })
    .select("-password")
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");
};

// lấy bệnh nhân
const layTatCaBenhNhan = async () => {
  return await PatientProfile.find()
    .populate("patientId", "name email") // lấy thông tin cơ bản của user
    .lean();
};

// lấy tất cả lịch hẹn
const layTatCaLichHen = async () => {
  return await MedicalExamination.find()
    .populate("patientProfileId")
    .populate("doctorId")
    .lean();
};
export {
  getListDepartment,
  getListPosition,
  getListDoctor,
  createDepartment,
  updateDepartment,
  capNhatTrangThaiChuyenKhoa,
  createPosition,
  updatePosition,
  capNhatTrangThaiChucVu,
  getAllNhanSu,
  addNhanSu,
  updateNhanSu,
  getListRole,
  searchUser,
  layVaiTro,
  themVaiTro,
  capNhatVaiTro,
  capNhatTrangThaiVaiTro,
  capNhatTrangThaiNhanSu,
  layTatCaBenhNhan,
  layTatCaLichHen,
};
