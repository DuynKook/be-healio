// Auth Service
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { ACCOUNT_TYPE, ACCOUNT_ROLE } from "config/constants";
import { OAuth2Client } from "google-auth-library";
import Role from "models/Roles";
import User from "models/Users";

const saltRounds = 10;
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Mã hóa mật khẩu
const hashPassword = async (plain: string) => {
  return await bcrypt.hash(plain, saltRounds);
};

// So sánh mật khẩu
const verifyPassword = async (plainText: string, hashed: string) => {
  return await bcrypt.compare(plainText, hashed);
};

// Kiểm tra email tồn tại
const checkEmailExist = async (email: string) => {
  return await User.findOne({ email });
};

// Đăng ký
const registerUser = async (
  fullName: string,
  username: string,
  password: string,
  email: string,
  phone: string,
  address: string,
  dateOfBirth: Date
) => {
  email = email.trim().toLowerCase();
  username = username.trim();

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new Error("Email đã được sử dụng.");

  const existingUsername = await User.findOne({ username });
  if (existingUsername) throw new Error("Tên đăng nhập đã được sử dụng.");

  if (!/^0\d{9}$/.test(phone)) throw new Error("Số điện thoại không hợp lệ.");
  if (new Date(dateOfBirth) > new Date())
    throw new Error("Ngày sinh không hợp lệ.");

  const patientRole = await Role.findOne({
    roleName: ACCOUNT_ROLE.KHACHHANG,
    status: "active",
  });
  if (!patientRole) throw new Error("Không tìm thấy vai trò bệnh nhân.");

  await User.create({
    fullName,
    username,
    password: await hashPassword(password),
    email,
    phone,
    address,
    dateOfBirth,
    accountType: ACCOUNT_TYPE.SYSTEM,
    roleId: patientRole._id,
  });
};

// Đăng nhập
const loginUser = async (username: string, password: string) => {
  const userRaw = await User.findOne({ username });
  if (!userRaw) throw new Error(`User ${username} not found.`);

  const user = await userRaw.populate([
    { path: "roleId", select: "roleName" },
    { path: "departmentId", select: "name image description status" },
  ]);

  const isMatch = await verifyPassword(password, user.password);
  if (!isMatch) throw new Error("Invalid password.");

  const payload = {
    _id: user._id,
    username: user.username,
    fullName: user.fullName,
    gender: user.gender,
    email: user.email,
    address: user.address,
    phone: user.phone,
    avatar: user.avatar,
    role: (user.roleId as any)?.roleName || "unknown",
    khoa:
      (user.departmentId as any[])?.map((dep) => ({
        _id: dep._id,
        name: dep.name,
        image: dep.image,
        description: dep.description,
        status: dep.status,
      })) || [],
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: "1d",
  });

  return { accessToken, user: payload };
};

// Đăng xuất
const logoutUser = async (token: string) => {
  try {
    jwt.verify(token, process.env.JWT_SECRET as string);
    return { success: true, message: "Logout successful" };
  } catch (err) {
    throw new Error("Invalid or expired token");
  }
};

// Verify Google token
const verifyGoogleToken = async (token: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  return ticket.getPayload();
};

// Login Google
const loginWithGoogle = async (token: string) => {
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
      roleId: patientRole._id,
      status: "active",
    });

    await user.save();
    user = await user.populate("roleId");
  }

  const payload = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: (user.roleId as any)?.roleName || "unknown",
    accountType: user.accountType,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET as string, {
    expiresIn: "1d",
  });

  return { user, accessToken };
};

export {
  hashPassword,
  verifyPassword,
  checkEmailExist,
  registerUser,
  loginUser,
  logoutUser,
  loginWithGoogle,
};
