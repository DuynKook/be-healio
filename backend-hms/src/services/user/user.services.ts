import getConnection from "config/connect.mongo";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { ACCOUNT_TYPE, ACCOUNT_ROLE } from "config/constants";
import { OAuth2Client } from "google-auth-library";
import Role from "models/Roles";
import User from "models/Users";

const saltRounds = 10;

// Mã hóa mật khẩu
const hashPassword = async (plain: string) => {
  return await bcrypt.hash(plain, saltRounds);
};

// So sánh mật khẩu
const comparePassword = async (plainText: string, hashed: string) => {
  return await bcrypt.compare(plainText, hashed);
};

// Kiểm tra email tồn tại
const isEmailExist = async (email: string) => {
  return await User.findOne({ email });
};

// Tạo user mới
const patientRegister = async (
  fullname: string,
  username: string,
  password: string,
  email: string,
  phone: string,
  address: string,
  dateOfBirth: Date
) => {
  // Chuẩn hóa
  email = email.trim().toLowerCase();
  username = username.trim();

  // Kiểm tra email trùng
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("Email đã được sử dụng.");
  }

  // Kiểm tra username trùng
  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    throw new Error("Tên đăng nhập đã được sử dụng.");
  }

  // Validate số điện thoại
  if (!/^0\d{9}$/.test(phone)) {
    throw new Error("Số điện thoại không hợp lệ.");
  }

  // Validate ngày sinh
  if (new Date(dateOfBirth) > new Date()) {
    throw new Error("Ngày sinh không hợp lệ.");
  }

  // Lấy role bệnh nhân
  const patientRole = await Role.findOne({
    roleName: "KHACHHANG",
    status: "active",
  });
  if (!patientRole) {
    throw new Error("Không tìm thấy vai trò bệnh nhân.");
  }

  // Tạo tài khoản
  await User.create({
    fullName: fullname,
    username,
    password: await bcrypt.hash(password, 10),
    email,
    phone,
    address,
    dateOfBirth,
    accountType: "SYSTEM",
    roleId: patientRole._id,
  });
};

// Xóa user theo ID
const handleDeleteUser = async (id: string) => {
  await User.deleteOne({ _id: id });
};

// Lấy tất cả user
const getAllUsers = async () => {
  return await User.find().lean();
};

// Lấy user theo ID
const getUserByID = async (id: string) => {
  const user = await User.findById(id)
    .populate("departmentId", "name image description")
    .populate("positionId", "name image description")
    .populate("roleId", "roleName");

  if (!user) {
    throw new Error("Người dùng không tồn tại");
  }

  return user;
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
  departmentId: string[] = [],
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
    ...(Array.isArray(positionId) && { positionId }),
    ...(Array.isArray(departmentId) && { departmentId }),
    ...(description !== undefined && { description }),
  };

  const result = await User.updateOne({ _id: id }, updateData);

  if (result.modifiedCount === 0) {
    throw new Error("Cập nhật không thành công hoặc không có thay đổi nào.");
  }

  return result;
};

// Cập nhật user
const handleUpdatePassword = async (
  id: string,
  oldPassword: string,
  newPassword?: string,
  newUsername?: string
) => {
  const user = await User.findById(id);
  if (!user) {
    throw new Error("Người dùng không tồn tại.");
  }

  const updateData: any = {};

  // Kiểm tra và cập nhật username nếu có
  if (newUsername && newUsername !== user.username) {
    const existingUsername = await User.findOne({ username: newUsername });
    if (existingUsername) {
      throw new Error("Tên đăng nhập đã tồn tại.");
    }
    updateData.username = newUsername;
  }

  // Kiểm tra và cập nhật mật khẩu nếu có
  if (newPassword) {
    const isMatch = await comparePassword(oldPassword, user.password);
    if (!isMatch) {
      throw new Error("Mật khẩu cũ không chính xác.");
    }
    const hashedPassword = await hashPassword(newPassword);
    updateData.password = hashedPassword;
  }

  // Không có gì thay đổi
  if (Object.keys(updateData).length === 0) {
    throw new Error("Không có thông tin nào được thay đổi.");
  }

  const result = await User.updateOne({ _id: id }, updateData);

  if (result.modifiedCount === 0) {
    throw new Error("Không có thay đổi hoặc cập nhật thất bại.");
  }

  return result;
};

// Đăng nhập
const handleUserLogin = async (username: string, password: string) => {
  await getConnection();
  const userRaw = await User.findOne({ username });
  if (!userRaw) {
    throw new Error(`User with username is ${username} not found.`);
  }

  const user = await userRaw.populate([
    { path: "roleId", select: "roleName" },
    { path: "departmentId", select: "name image description status" }, // hoặc không select gì
  ]);

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid password.");
  }

  const roleName = (user.roleId as any)?.roleName || "unknown";
  const khoa =
    (user.departmentId as any[])?.map((dep) => ({
      _id: dep._id,
      name: dep.name,
      image: dep.image,
      description: dep.description,
      status: dep.status,
    })) || [];

  const payload = {
    _id: user._id,
    username: user.username,
    fullName: user.fullName,
    gender: user.gender,
    email: user.email,
    address: user.address,
    phone: user.phone,
    avatar: user.avatar,
    role: roleName,
    khoa: khoa,
  };

  const secret = process.env.JWT_SECRET;
  const accessToken = jwt.sign(payload, secret as string, {
    expiresIn: "1d", // thời gian hết hạn của token
  });

  return { accessToken, user: payload };
};

const handleUserLogout = async (token: string) => {
  try {
    // Nếu bạn không có blacklist thì không cần verify
    jwt.verify(token, process.env.JWT_SECRET as string);
    return { success: true, message: "Logout successful" };
  } catch (err) {
    throw new Error("Invalid or expired token");
  }
};

const getTruongKhoa = async () => {
  const TruongKhoaRole = await Role.findOne({ roleName: "TruongKhoa" });
  if (!TruongKhoaRole) throw new Error("Role TruongKhoa not found");

  const TruongKhoa = await User.find({ roleId: TruongKhoaRole._id })
    .populate("roleId", "roleName")
    .lean();

  return TruongKhoa;
};

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Verify Google token
const verifyGoogleToken = async (token: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  return ticket.getPayload();
};

// Login với Google (dùng email duy nhất)
const googleLogin = async (token: string) => {
  const userData = await verifyGoogleToken(token);

  let user = await User.findOne({ email: userData.email }).populate("roleId");

  if (!user) {
    const patientRole = await Role.findOne({
      roleName: ACCOUNT_ROLE.KHACHHANG,
    });
    if (!patientRole) throw new Error("Không tìm thấy role KhachHang");

    user = new User({
      fullName: userData.name,
      email: userData.email,
      username: userData.email,
      password: null,
      accountType: ACCOUNT_TYPE.GOOGLE,
      avatar: userData.picture,
      roleId: patientRole._id, // ✅ sẽ đúng roleId KhachHang trong DB
      status: "active",
    });

    await user.save();
    // populate lại cho chắc
    user = await user.populate("roleId");
  }

  const roleName = (user.roleId as any)?.roleName || "unknown";
  // tạo payload cho JWT
  const payload = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: roleName, //
    accountType: user.accountType,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: "1d",
  });

  return { user, accessToken };
};

export {
  patientRegister,
  getAllUsers,
  handleDeleteUser,
  getUserByID,
  handleUpdateUser,
  handleUserLogin,
  hashPassword,
  comparePassword,
  isEmailExist,
  handleUserLogout,
  handleUpdatePassword,
  getTruongKhoa,
  googleLogin,
};
