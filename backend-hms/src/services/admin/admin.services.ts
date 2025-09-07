import getConnection from "config/connect.mongo";
import "dotenv/config";
import bcrypt from "bcrypt";
<<<<<<< HEAD
import MedicalSpecialty from "models/MedicalSpecialty";
import Position from "models/Position";
=======
>>>>>>> 9f773c179d62ff4754fd9b84180c933e505073b1
import Role from "models/Roles";
import User from "models/Users";
import Article from "models/Article";
import ArticleTopic from "models/ArticleTopic";
import { sendWelcomeEmail } from "services/email/email.services";

<<<<<<< HEAD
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
=======

>>>>>>> 9f773c179d62ff4754fd9b84180c933e505073b1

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

// Admin tạo tài khoản
const taoTaiKhoanChoNhanSu = async (
  userId: string,
  username: string,
  password: string
) => {
  // Kiểm tra tham số
  if (!userId || !username || !password) {
    throw new Error("Thiếu thông tin bắt buộc để tạo tài khoản.");
  }

  // Kiểm tra username đã tồn tại (ngoại trừ user hiện tại)
  const existingUser = await User.findOne({ username, _id: { $ne: userId } });
  if (existingUser) {
    throw new Error("Username đã được sử dụng.");
  }

  // Hash mật khẩu
  const hashedPassword = await bcrypt.hash(password, 10);

  // Cập nhật nhân sự với username, password, status = active
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        username,
        password: hashedPassword,
        status: "active",
      },
    },
    { new: true } // Trả về document sau khi update
  );

  if (!updatedUser) {
    throw new Error("Không tìm thấy nhân sự để tạo tài khoản.");
  }

  // Gửi email chào mừng
  try {
    await sendWelcomeEmail({
      fullName: updatedUser.fullName,
      username,
      email: updatedUser.email,
      password,   
    });
  } catch (err) {
    console.error("Gửi email thất bại:", err);
    // tuỳ trường hợp: có thể throw hoặc chỉ log
  }

  return updatedUser;
};

// Admin cập nhật User
const capNhatTaiKhoan = async (
  id: string,
  data: {
    username?: string;
    status?: "active" | "inactive";
  }
) => {
  // Kiểm tra user tồn tại
  const user = await User.findById(id);
  if (!user) {
    throw new Error("Không tìm thấy người dùng");
  }

  // Nếu có truyền username mới thì kiểm tra trùng lặp
  if (data.username && data.username !== user.username) {
    const existingUser = await User.findOne({ username: data.username });
    if (existingUser) {
      throw new Error("Tên đăng nhập đã được sử dụng");
    }
  }

  // Chỉ lấy các field hợp lệ để update
  const updateData: Partial<typeof data> = {};
  if (data.username) updateData.username = data.username;
  if (data.status) updateData.status = data.status;

  // Update và trả về bản ghi mới
  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true,
  });
  if (!updatedUser) {
    throw new Error("Cập nhật không thành công");
  }

  return updatedUser;
};


const capNhatTrangThaiTaiKhoan = async (id: string) => {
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
}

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
}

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
const capNhatTrangThaiChuDe= async (id: string) => {
  const topic = await ArticleTopic.findById(id);
  if (!topic) throw new Error("Không tìm thấy chủ đề");
  topic.isActive = !topic.isActive;
  return await topic.save();
};

// Lấy vai trò
const layVaiTro = async () => {
  return await Role.find().lean();
};

// Thêm vai trò
const themVaiTro= async (data: {
  roleName: string;
  description?: string;
}) => {
  const role = new Role(data);
  return await role.save();
};

// Sửa vai trò
const capNhatVaiTro = async (id: string, data: {
  roleName?: string;
  description?: string;
  status?: "active" | "inactive";
}) => {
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
    throw new Error("Không thể xóa! Trong vai trò này vẫn còn bác sĩ hoạt động.");
  }

  return await Role.findByIdAndUpdate(
    id,
    { status: "inactive" },
    { new: true }
  );
};

export {
    getListDoctor,
    getListUser,
    taoTaiKhoanChoNhanSu,
    capNhatTaiKhoan,
    getListRole,
    searchUser,
    layBaiViet,
    themBaiViet,
    capNhatBaiViet,
    capNhatTrangThaiTaiKhoan,
    capNhatTrangThaiXuatBan,
    layChuDeBaiViet,
    themChuDeBaiViet,
    capNhatChuDeBaiViet,
    capNhatTrangThaiChuDe,
    layVaiTro,
    themVaiTro,
    capNhatVaiTro,
    capNhatTrangThaiVaiTro,
};
