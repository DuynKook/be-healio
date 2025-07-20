import getConnection from "config/connect.mongo";
import "dotenv/config";
import Department from "models/Departments";
import Position from "models/Position";
import Role from "models/Roles";
import User from "models/Users";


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

export {
    getListDepartment,
    getListPosition,
    getListDoctor,
    createDepartment,
    updateDepartment,
    createPosition,
    updatePosition,
    getListUser,
};
