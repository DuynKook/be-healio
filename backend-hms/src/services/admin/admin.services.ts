import getConnection from "config/connect.mongo";
import "dotenv/config";
import bcrypt from "bcrypt";
import MedicalSpecialty from "models/MedicalSpecialty";
import Position from "models/Position";
import Role from "models/Roles";
import User from "models/Users";
import Article from "models/Article";
import ArticleTopic from "models/ArticleTopic";
import { sendWelcomeEmail } from "services/email/email.services";

// ================== Chuyên khoa ================== //
const getListDepartment = async () => {
  return await MedicalSpecialty.find().lean();
};

const createDepartment = async (data: {
  name: string;
  image?: string;
  description?: string;
}) => {
  const department = new MedicalSpecialty(data);
  return await department.save();
};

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

const capNhatTrangThaiChuyenKhoa = async (id: string) => {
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

// ================== Chức vụ ================== //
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

const capNhatTrangThaiChucVu = async (id: string) => {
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

// ================== Nhân sự & User ================== //
const getListDoctor = async () => {
  const doctorRole = await Role.findOne({ roleName: "DOCTOR" });

  if (!doctorRole) {
    throw new Error('Role "doctor" not found');
  }

  return await User.find({
    roleId: doctorRole._id,
    status: "active",
  })
    .select("-password")
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");
};

const getListUser = async () => {
  return await User.find({})
    .select("-password")
    .populate("roleId")
    .populate("positionId")
    .populate("departmentId");
};

const taoTaiKhoanChoNhanSu = async (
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

const capNhatTaiKhoan = async (
  id: string,
  data: { username?: string; status?: "active" | "inactive" }
) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Không tìm thấy người dùng");

  if (data.username && data.username !== user.username) {
    const existingUser = await User.findOne({ username: data.username });
    if (existingUser) throw new Error("Tên đăng nhập đã được sử dụng");
  }

  const updateData: partial<typeof data> = {};
  if (data.username) updateData.username = data.username;
  if (data.status) updateData.status = data.status;

  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true,
  });
  if (!updatedUser) throw new Error("Cập nhật không thành công");

  return updatedUser;
};

const capNhatTrangThaiTaiKhoan = async (id: string) => {
  const user = await User.findById(id);
  if (!user) throw new Error("Không tìm thấy nhân sự");

  return await User.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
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

// ================== Vai trò ================== //
const getListRole = async () => {
  return await Role.find().lean();
};

const layVaiTro = async () => {
  return await Role.find().lean();
};

const themVaiTro = async (data: { roleName: string; description?: string }) => {
  const role = new Role(data);
  return await role.save();
};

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

const capNhatTrangThaiVaiTro = async (id: string) => {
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

// ================== Bài viết ================== //
const layBaiViet = async () => {
  return await Article.find()
    .populate("author", "name email")
    .populate("relatedDoctorIds", "name")
    .populate("relatedDepartmentId", "name")
    .populate("topicId", "name")
    .lean();
};

const themBaiViet = async (data: {
  title: string;
  slug?: string;
  summary?: string;
  content?: string;
  thumbnail?: string;
  tags?: string[];
  category?: "Blog" | "Tư vấn" | "Tin tức";
  author?: string;
  relatedDoctorIds?: string[];
  relatedDepartmentId?: string;
  topicId?: string;
  isPublished?: boolean;
}) => {
  const article = new Article(data);
  return await article.save();
};

const capNhatBaiViet = async (
  id: string,
  data: {
    title?: string;
    slug?: string;
    summary?: string;
    content?: string;
    thumbnail?: string;
    tags?: string[];
    category?: "Blog" | "Tư vấn" | "Tin tức";
    author?: string;
    relatedDoctorIds?: string[];
    relatedDepartmentId?: string;
    topicId?: string;
    isPublished?: boolean;
    publishedAt?: Date;
  }
) => {
  return await Article.findByIdAndUpdate(id, data, { new: true });
};

const capNhatTrangThaiXuatBan = async (id: string) => {
  const article = await Article.findById(id);
  if (!article) throw new Error("Không tìm thấy bài viết");

  article.isPublished = !article.isPublished;
  return await article.save();
};

// ================== Chủ đề bài viết ================== //
const layChuDeBaiViet = async () => {
  return await ArticleTopic.find().lean();
};

const themChuDeBaiViet = async (data: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isactive?: boolean;
}) => {
  const topic = new ArticleTopic(data);
  return await topic.save();
};

const capNhatChuDeBaiViet = async (
  id: string,
  data: {
    name?: string;
    slug?: string;
    description?: string;
    image?: string;
    isactive?: boolean;
  }
) => {
  return await ArticleTopic.findByIdAndUpdate(id, data, { new: true });
};

const capNhatTrangThaiChuDe = async (id: string) => {
  const topic = await ArticleTopic.findById(id);
  if (!topic) throw new Error("Không tìm thấy chủ đề");
  topic.isactive = !topic.isactive;
  return await topic.save();
};

// ================== Export ================== //
export {
  // Chuyên khoa
  getListDepartment,
  createDepartment,
  updateDepartment,
  capNhatTrangThaiChuyenKhoa,

  // Chức vụ
  getListPosition,
  createPosition,
  updatePosition,
  capNhatTrangThaiChucVu,

  // Nhân sự & User
  getListDoctor,
  getListUser,
  taoTaiKhoanChoNhanSu,
  capNhatTaiKhoan,
  capNhatTrangThaiTaiKhoan,
  searchUser,

  // Vai trò
  getListRole,
  layVaiTro,
  themVaiTro,
  capNhatVaiTro,
  capNhatTrangThaiVaiTro,

  // Bài viết
  layBaiViet,
  themBaiViet,
  capNhatBaiViet,
  capNhatTrangThaiXuatBan,

  // Chủ đề
  layChuDeBaiViet,
  themChuDeBaiViet,
  capNhatChuDeBaiViet,
  capNhatTrangThaiChuDe,
};
