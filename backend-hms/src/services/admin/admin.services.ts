import getConnection from "config/connect.mongo";
import "dotenv/config";
import bcrypt from "bcrypt";
import MedicalSpecialty from "models/MedicalSpecialty";
import Position from "models/Position";
import Role from "models/Roles";
import User from "models/Users";
import Article from "models/Article";
import ArticleTopic from "models/ArticleTopic";
import PatientProfile from "models/PatientProfile";
import MedicalExamination from "models/MedicalExaminations";
import { sendWelcomeEmail } from "services/email/email.services";

// Mã hóa mật khẩu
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
  description?: string
) => {
  // Kiểm tra username đã tồn tại
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    // So sánh mật khẩu nếu username đã tồn tại
    const isSamePassword = await bcrypt.compare(
      password,
      existingUser.password
    );
    if (isSamePassword) {
      throw new Error(
        "Tài khoản với username và mật khẩu giống nhau đã tồn tại."
      );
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

  if (role.roleName === "BacSi") {
    if (!departmentId || departmentId.length === 0) {
      throw new Error("Bác sĩ phải có phòng ban (departmentId).");
    }
    if (!positionId || positionId.length === 0) {
      throw new Error("Bác sĩ phải có chức vụ (positionId).");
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
    departmentId,
    positionId,
    description,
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
  if (data.roleId && data.roleId !== user.roleId.toString()) {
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

  // Gộp dữ liệu để update
  const updateData = {
    ...data,
    ...(data.roleId && { roleId: updatedRoleId }),
  };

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

const layBaiViet = async () => {
  return await Article.find()
    .populate("author", "name email")
    .populate("relatedDoctorIds", "name")
    .populate("relatedDepartmentId", "name")
    .populate("topicId", "name")
    .lean();
};

// Thêm chuyên khoa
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

// Sửa chuyên khoa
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

// chủ đề bài viết
const layChuDeBaiViet = async () => {
  return await ArticleTopic.find().lean();
};

// Thêm chủ đề
const themChuDeBaiViet = async (data: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}) => {
  const topic = new ArticleTopic(data);
  return await topic.save();
};

// Cập nhật chủ đề
const capNhatChuDeBaiViet = async (
  id: string,
  data: {
    name?: string;
    slug?: string;
    description?: string;
    image?: string;
    isActive?: boolean;
  }
) => {
  return await ArticleTopic.findByIdAndUpdate(id, data, { new: true });
};

// Bật/Tắt chủ đề
const capNhatTrangThaiChuDe = async (id: string) => {
  const topic = await ArticleTopic.findById(id);
  if (!topic) throw new Error("Không tìm thấy chủ đề");
  topic.isActive = !topic.isActive;
  return await topic.save();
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
  getListUser,
  createUserByAdmin,
  updateUserByAdmin,
  getListRole,
  searchUser,
  layVaiTro,
  themVaiTro,
  capNhatVaiTro,
  capNhatTrangThaiVaiTro,
  layBaiViet,
  themBaiViet,
  capNhatBaiViet,
  capNhatTrangThaiNhanSu,
  capNhatTrangThaiXuatBan,
  layChuDeBaiViet,
  themChuDeBaiViet,
  capNhatChuDeBaiViet,
  capNhatTrangThaiChuDe,
  layTatCaBenhNhan,
  layTatCaLichHen,
};
