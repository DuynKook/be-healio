import getConnection from "config/connect.mongo";
import "dotenv/config";
import bcrypt from "bcrypt";
import Department from "models/Departments";
import Position from "models/Position";
import Role from "models/Roles";
import User from "models/Users";
import { sendWelcomeEmail } from "services/email/email.services";


// Mã hóa mật khẩu
const getListDepartment = async () => {
    return await Department.find().lean();
};

// Thêm chuyên khoa
const createDepartment = async (data: {
  name: string;
  image?: string;
  description?: string;
}) => {
  const department = new Department(data);
  return await department.save();
};

// Sửa chuyên khoa
const updateDepartment = async (id: string, data: {
  name?: string;
  image?: string;
  description?: string;
  status?: "active" | "inactive";
}) => {
  return await Department.findByIdAndUpdate(id, data, { new: true });
};

const getListPosition = async () => {
    return await Position.find().lean();
}

const createPosition = async (data: {
  name: string;
  description?: string;
}) => {
  const position = new Position(data);
  return await position.save();
};

const updatePosition = async (id: string, data: {
  name?: string;
  description?: string;
  status?: "active" | "inactive";
}) => {
  return await Position.findByIdAndUpdate(id, data, { new: true });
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

//fetch user
const getListUser = async () => {
  const users = await User.find({})
    .select("-password") // không trả về password
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");

  return users;
};

// Admin tạo User
const createUserByAdmin = async (
  fullName: string,
  username: string,
  password: string,
  email: string,
  phone: string,
  accountType: string = "SYSTEM",
  roleId: string,
  address?: string,
  dateOfBirth?: Date,
  gender?: boolean,
  departmentId?: string[],
  positionId?: string[],
  avatar?: string,
  price?: number
) => {
  // Kiểm tra username đã tồn tại
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    // So sánh mật khẩu nếu username đã tồn tại
    const isSamePassword = await bcrypt.compare(password, existingUser.password);
    if (isSamePassword) {
      throw new Error("Tài khoản với username và mật khẩu giống nhau đã tồn tại.");
    } else {
      throw new Error("Username đã được sử dụng.");
    }
  }

  // Kiểm tra email
  const existingEmail = await User.findOne({ email });
  if (existingEmail) throw new Error("Email đã được sử dụng.");

  // Kiểm tra số điện thoại
  const existingPhone = await User.findOne({ phone });
  if (existingPhone) throw new Error("Số điện thoại đã được sử dụng.");

  // Tìm vai trò
  const role = await Role.findById(roleId);
    if (!role || role.status !== "active") {
      throw new Error(`Không tìm thấy vai trò: ${roleId}`);
    }

    if (role.roleName === "DOCTOR") {
      if (!departmentId || departmentId.length === 0) {
        throw new Error("Bác sĩ phải có phòng ban (departmentId).");
      }
      if (!positionId || positionId.length === 0) {
        throw new Error("Bác sĩ phải có chức vụ (positionId).");
      }
      if (!price) {
        throw new Error("Bác sĩ phải có đơn giá khám (price).");
      }
    }
    
  // Hash mật khẩu
  const hashedPassword = await bcrypt.hash(password, 10);

  // Tạo tài khoản mới
  await User.create({
    fullName,
    username,
    password: hashedPassword,
    email,
    phone,
    accountType: accountType?.toUpperCase() || "SYSTEM",
    roleId: role._id,
    address: address || "",
    dateOfBirth: dateOfBirth || null,
    gender,
    avatar: avatar || null,
    price: price ?? null,
    departmentId,
    positionId,
    status: "active",
  });
   await sendWelcomeEmail({
    fullName,
    username,
    email,
    password,
    roleName: role.roleName,
    });
};

// Admin cập nhật User
const updateUserByAdmin = async (
  id: string,
  fullName?: string,
  gender?: boolean,
  dateOfBirth?: Date,
  phone?: string,
  email?: string,
  address?: string,
  avatar?: string | null,
  price?: number | null,
  positionId: string[] = [],
  departmentId: string[] = [],
  roleId?: string
) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Không tìm thấy người dùng");

  // Kiểm tra email trùng (với người khác)
  if (email && email !== user.email) {
    const existingEmail = await User.findOne({ email });
    if (existingEmail && existingEmail._id.toString() !== id)
      throw new Error("Email đã được sử dụng.");
  }

  // Kiểm tra sđt trùng
  if (phone && phone !== user.phone) {
    const existingPhone = await User.findOne({ phone });
    if (existingPhone && existingPhone._id.toString() !== id)
      throw new Error("Số điện thoại đã được sử dụng.");
  }

  // Nếu cập nhật role
  let updatedRoleId = user.roleId;
  if (roleId && roleId !== user.roleId.toString()) {
    const role = await Role.findById(roleId);
    if (!role || role.status !== "active") {
      throw new Error("Vai trò không hợp lệ hoặc đã bị vô hiệu hóa.");
    }
    updatedRoleId = role._id;
  }

  // Nếu là bác sĩ thì cần có phòng ban, chức vụ, và đơn giá
  const roleDoc = await Role.findById(updatedRoleId);
  if (roleDoc?.roleName === "DOCTOR") {
    if (!departmentId || departmentId.length === 0) {
      throw new Error("Bác sĩ phải có phòng ban.");
    }
    if (!positionId || positionId.length === 0) {
      throw new Error("Bác sĩ phải có chức vụ.");
    }
    if (!price || price < 0) {
      throw new Error("Bác sĩ phải có đơn giá khám hợp lệ.");
    }
    if (!Number.isInteger(price)) {
      throw new Error("Giá khám không được là số thập phân.");
    }
  }

  // Chuẩn bị dữ liệu cập nhật
  const updateData: any = {
    ...(fullName !== undefined && { fullName }),
    ...(gender !== undefined && { gender }),
    ...(dateOfBirth !== undefined && { dateOfBirth }),
    ...(phone !== undefined && { phone }),
    ...(email !== undefined && { email }),
    ...(address !== undefined && { address }),
    ...(avatar !== undefined && { avatar }),
    ...(price !== undefined && { price }),
    positionId,
    departmentId,
    ...(roleId && { roleId: updatedRoleId }),
  };

  const result = await User.updateOne({ _id: id }, updateData);
  if (result.modifiedCount === 0) {
    throw new Error("Cập nhật không thành công hoặc không có thay đổi.");
  }

  return result;
};

const getListRole = async () => {
  return await Role.find().lean();
}

const searchUserByName = async (name: string) => {
  return await User.find({
    fullName: { $regex: name, $options: "i" },
  })
    .select("-password")
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");
};

export {
    getListDepartment,
    getListPosition,
    getListDoctor,
    createDepartment,
    updateDepartment,
    createPosition,
    updatePosition,
    getListUser,
    createUserByAdmin,
    updateUserByAdmin,
    getListRole,
    searchUserByName,
};
