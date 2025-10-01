import User from "models/Users";
import Role from "models/Roles";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { hashPassword, verifyPassword } from "../auth/auth.service";
import { sendWelcomeEmail } from "services/email/email.service";
import Position from "models/Position";

// Lấy tất cả user
const findAllUsers = async () => {
  return await User.find({})
    .select("-password")
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");
};

// Lấy user theo ID
const findUserByID = async (id: string) => {
  const user = await User.findById(id)
    .populate("departmentId", "name image description")
    .populate("positionId", "name image description")
    .populate("roleId", "roleName");

  if (!user) throw new Error("Người dùng không tồn tại");

  return user;
};

// Xóa user theo ID
const handleDeleteUser = async (id: string) => {
  await User.deleteOne({ _id: id });
};

// Cập nhật user
const handleUpdateUser = async (
  id: string,
  fullName?: string,
  gender?: boolean,
  dateOfBirth?: Date,
  phone?: string,
  email?: string,
  address?: string,
  avatar?: string,
  price?: number | null,
  positionId: string[] = [],
  departmentId?: string, // chỉ nhận 1 chuyên khoa
  description?: string | null
) => {
  const updateData: any = {
    ...(fullName !== undefined && { fullName }),
    ...(gender !== undefined && { gender }),
    ...(dateOfBirth !== undefined && { dateOfBirth }),
    ...(phone !== undefined && { phone }),
    ...(email !== undefined && { email }),
    ...(address !== undefined && { address }),
    ...(avatar !== undefined && { avatar }),
    ...(price !== undefined && { price }),
    ...(Array.isArray(positionId) && positionId.length > 0 && { positionId }),
    ...(departmentId && { departmentId: [departmentId] }), // convert thành mảng 1 phần tử
    ...(description !== undefined && { description }),
  };

  const result = await User.updateOne({ _id: id }, updateData);
  if (result.modifiedCount === 0) {
    throw new Error("Cập nhật không thành công hoặc không có thay đổi nào.");
  }

  return result;
};

// Cập nhật mật khẩu / username
const handleUpdatePassword = async (
  id: string,
  oldPassword: string,
  newPassword?: string,
  newUsername?: string
) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Người dùng không tồn tại.");

  const updateData: any = {};

  if (newUsername && newUsername !== user.username) {
    const existingUsername = await User.findOne({ username: newUsername });
    if (existingUsername) throw new Error("Tên đăng nhập đã tồn tại.");
    updateData.username = newUsername;
  }

  if (newPassword) {
    const isMatch = await verifyPassword(oldPassword, user.password);
    if (!isMatch) throw new Error("Mật khẩu cũ không chính xác.");
    updateData.password = await hashPassword(newPassword);
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("Không có thông tin nào được thay đổi.");
  }

  const result = await User.updateOne({ _id: id }, updateData);
  if (result.modifiedCount === 0) throw new Error("Cập nhật thất bại.");

  return result;
};

// Lấy danh sách trưởng khoa
const findDepartmentHeads = async () => {
  const TruongKhoaRole = await Role.findOne({ roleName: "TruongKhoa" });
  if (!TruongKhoaRole) throw new Error("Role TruongKhoa not found");

  return await User.find({ roleId: TruongKhoaRole._id })
    .populate("roleId", "roleName")
    .lean();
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

const findListDoctor = async () => {
  const doctorRole = await Role.findOne({ roleName: "BacSi" });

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

// Tạo tài khoản cho nhân sự - admin
const createAccountForStaff = async (
  userId: string,
  username: string,
  password: string
) => {
  if (!userId || !username || !password) {
    throw new Error("Thiếu thông tin bắt buộc để tạo tài khoản.");
  }

  const existingUser = await User.findOne({ username, _id: { $ne: userId } });
  if (existingUser) {
    throw new Error("Username đã được sử dụng.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: { username, password: hashedPassword, status: "active" },
    },
    { new: true }
  );

  if (!updatedUser) {
    throw new Error("Không tìm thấy nhân sự để tạo tài khoản.");
  }

  try {
    await sendWelcomeEmail({
      fullName: updatedUser.fullName,
      username,
      email: updatedUser.email,
      password,
    });
  } catch (err) {
    console.error("Gửi email thất bại:", err);
  }

  return updatedUser;
};

// Cập nhật thông tin tài khoản của admin
const updateStaffAccount = async (
  id: string,
  data: { username?: string; status?: "active" | "inactive" }
) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Không tìm thấy người dùng");

  if (data.username && data.username !== user.username) {
    const existingUser = await User.findOne({ username: data.username });
    if (existingUser) throw new Error("Tên đăng nhập đã được sử dụng");
  }

  const updateData: Partial<typeof data> = {};
  if (data.username) updateData.username = data.username;
  if (data.status) updateData.status = data.status;

  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true,
  });
  if (!updatedUser) throw new Error("Cập nhật không thành công");

  return updatedUser;
};

// Cập nhật trạng thái tài khoản (inactive) - admin
const deactivateStaffAccount = async (id: string) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Không tìm thấy nhân sự");

  return await User.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

const createStaff = async (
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
const updateStaff = async (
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

const updateStaffStatus = async (id: string) => {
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

const findDoctorsByDepartmentID = async (departmentId: string) => {
  if (!mongoose.Types.ObjectId.isValid(departmentId)) {
    throw new Error("Invalid department ID");
  }

  const roles = await Role.find({
    roleName: { $in: ["BacSi", "TruongKhoa"] },
  });
  const roleIds = roles.map((r) => r._id);

  const positions = await Position.find({
    name: { $in: ["Trưởng khoa", "Bác sĩ điều trị"] },
  });
  const positionIds = positions.map((p) => p._id);

  return await User.find({
    departmentId: new mongoose.Types.ObjectId(departmentId),
    roleId: { $in: roleIds },
    positionId: { $in: positionIds },
  })
    .populate("departmentId")
    .populate("roleId")
    .populate("positionId");
};

export {
  findAllUsers,
  findUserByID,
  handleDeleteUser,
  handleUpdateUser,
  handleUpdatePassword,
  findDepartmentHeads,
  searchUser,
  findListDoctor,
  createAccountForStaff,
  updateStaffAccount,
  deactivateStaffAccount,
  createStaff,
  updateStaff,
  updateStaffStatus,
  findDoctorsByDepartmentID,
};
