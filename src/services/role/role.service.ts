import "dotenv/config";
import Role from "models/Roles";
import User from "models/Users";

// Lấy tất cả vai trò
const findAllRoles = async () => {
  return await Role.find().lean();
};

// Thêm vai trò
const createRole = async (data: { roleName: string; description?: string }) => {
  const role = new Role(data);
  return await role.save();
};

// Cập nhật vai trò
const updateRoleById = async (
  id: string,
  data: {
    roleName?: string;
    description?: string;
    status?: "active" | "inactive";
  }
) => {
  return await Role.findByIdAndUpdate(id, data, { new: true });
};

// Cập nhật trạng thái vai trò (soft delete)
const updateRoleStatus = async (id: string) => {
  // Kiểm tra còn bác sĩ hoạt động hay không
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

// Tìm kiếm vai trò theo tên hoặc mô tả
const searchRoles = async (keyword: string) => {
  return await Role.find({
    $or: [
      { roleName: { $regex: keyword, $options: "i" } },
      { description: { $regex: keyword, $options: "i" } },
    ],
  }).lean();
};

export { findAllRoles, createRole, updateRoleById, updateRoleStatus, searchRoles };
