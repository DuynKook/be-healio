import { NextFunction, Request, Response } from "express";

import "dotenv/config";
import {
  createAccountForStaff,
  createStaff,
  deactivateStaffAccount,
  findAllUsers,
  findDepartmentHeads,
  findDoctorsByDepartmentID,
  findListDoctor,
  findUserByID,
  handleDeleteUser,
  handleUpdatePassword,
  handleUpdateUser,
  searchUser,
  updateStaff,
  updateStaffAccount,
  updateStaffStatus,
} from "services/user/user.service";

// Xóa user
const postDeleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await handleDeleteUser(id);
    return res.redirect("/");
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).send("Internal Server Error");
  }
};

// Xem thông tin user
const getViewUserByID = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await findUserByID(id); // Gọi service lấy user

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({ data: user }); // Gửi response về client
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

// Cập nhật user
const putUpdateUser = async (req: Request, res: Response) => {
  try {
    const {
      id,
      fullName,
      gender,
      dateOfBirth,
      phone,
      email,
      address,
      avatar, // file upload sẽ được xử lý riêng
      price,
      positionId,
      departmentId,
      description,
    } = req.body;

    await handleUpdateUser(
      id,
      fullName,
      gender === "true" || gender === true
        ? true
        : gender === "false" || gender === false
        ? false
        : undefined,
      dateOfBirth ? new Date(dateOfBirth) : undefined,
      phone,
      email,
      address,
      avatar,
      price !== undefined && price !== null ? Number(price) : undefined,
      Array.isArray(positionId) ? positionId : positionId ? [positionId] : [],
      Array.isArray(departmentId)
        ? departmentId
        : departmentId
        ? [departmentId]
        : [],
      description ? description : undefined
    );

    res.status(200).json({ message: "Cập nhật thông tin thành công" });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Lỗi cập nhật người dùng" });
    return;
  }
};

const putUpdatePassword = async (req: Request, res: Response) => {
  try {
    const { id, oldPassword, newPassword, newUsername } = req.body;

    if (!id) {
      res.status(400).json({ message: "Thiếu ID người dùng." });
      return;
    }

    if (!oldPassword && !newPassword && !newUsername) {
      res.status(400).json({ message: "Không có thông tin cần cập nhật." });
      return;
    }

    await handleUpdatePassword(id, oldPassword, newPassword, newUsername);
    res.status(200).json({ message: "Cập nhật tài khoản thành công." });
    return;
  } catch (error: any) {
    console.error("Error:", error);
    res
      .status(500)
      .json({ message: error.message || "Lỗi cập nhật tài khoản." });
    return;
  }
};

const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await findAllUsers();
    res.status(200).json({ data: users });
  } catch (error) {
    console.error("Error fetching user list:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getDepartmentHeads = async (req: Request, res: Response) => {
  try {
    const TruongKhoa = await findDepartmentHeads();
    res.status(200).json({ data: TruongKhoa });
  } catch (error) {
    console.error("Error fetching TruongKhoa:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getSearchUser = async (req: Request, res: Response) => {
  try {
    const { keyword } = req.query;
    if (!keyword || typeof keyword !== "string") {
      return res
        .status(400)
        .json({ message: "Thiếu hoặc sai từ khóa tìm kiếm" });
    }

    const users = await searchUser(keyword);
    res.status(200).json({ data: users });
  } catch (error: any) {
    console.error("Lỗi tìm user theo tên:", error);
    res.status(500).json({ message: error.message || "Lỗi server" });
  }
};

const getAllDoctors = async (req: Request, res: Response) => {
  try {
    const doctors = await findListDoctor(); // Lấy danh sách bác sĩ từ service
    res.status(200).json({ data: doctors }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

//admin
const postCreateUser = async (req: Request, res: Response) => {
  try {
    const { userId, username, password } = req.body;
    // Tạo user
    const updatedUser = await createAccountForStaff(userId, username, password);
    return res.status(201).json({
      success: true,
      message: "Tạo tài khoản nhân sự thành công",
      data: updatedUser,
    });
  } catch (error: any) {
    console.error("Lỗi tạo user bởi admin:", error);
    return res.status(400).json({ message: error.message || "Lỗi server." });
  }
};

const putUpdateStaffAccount = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // lấy id từ URL
    const { username, status } = req.body;

    // Gom dữ liệu update, chỉ thêm nếu có
    const updateData: {
      username?: string;
      status?: "active" | "inactive";
    } = {};

    if (username) updateData.username = username;
    if (status) updateData.status = status;

    // Gọi service cập nhật
    const updatedUser = await updateStaffAccount(id, updateData);

    return res.status(200).json({
      success: true,
      message: "Cập nhật tài khoản thành công",
      data: updatedUser,
    });
  } catch (error: any) {
    console.error("Lỗi cập nhật tài khoản bởi admin:", error);
    return res.status(400).json({
      message: error.message || "Lỗi không xác định khi cập nhật tài khoản",
    });
  }
};

const putDeactivateStaffAccount = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await deactivateStaffAccount(id);
    return res.status(200).json({
      message: "Xóa nhân sự thành công",
      data: user,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message || "Lỗi khi xóa nhân sự",
    });
  }
};

// quản lý nhân sự

const postCreateStaff = async (req: Request, res: Response) => {
  try {
    const {
      fullName,
      email,
      phone,
      roleId,
      accountType,
      address,
      dateOfBirth,
      gender,
      avatar,
      departmentId,
      positionId,
      description,
    } = req.body;
    // Thêm nhân sự
    await createStaff(
      fullName,
      email,
      phone,
      roleId,
      accountType || "SYSTEM",
      address,
      dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender,
      avatar,
      departmentId,
      positionId,
      description
    );
    res.status(201).json({ success: true, message: "Tạo nhân sự thành công" });
  } catch (error: any) {
    console.error("Lỗi tạo nhân sự:", error);
    return res.status(400).json({ message: error.message || "Lỗi server." });
  }
};

const putUpdateStaff = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // lấy id từ URL
    const {
      fullName,
      gender,
      dateOfBirth,
      phone,
      email,
      address,
      avatar,
      positionId,
      departmentId,
      roleId,
      description,
      status,
    } = req.body;

    // Parse gender
    const parsedGender =
      gender === "true" || gender === true
        ? true
        : gender === "false" || gender === false
        ? false
        : undefined;

    // Tạo object data để gửi
    const updateData = {
      fullName,
      gender: parsedGender,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      phone,
      email,
      address,
      avatar,
      // Chuyển string[] sang ObjectId[] trong service nên chỉ cần giữ string[]
      positionId: Array.isArray(positionId)
        ? positionId
        : positionId
        ? [positionId]
        : undefined,
      departmentId: Array.isArray(departmentId)
        ? departmentId
        : departmentId
        ? [departmentId]
        : undefined,
      roleId,
      description,
      status,
    };

    // Gọi hàm mới
    const updatedUser = await updateStaff(id, updateData);

    res.status(200).json({
      success: true,
      message: "Cập nhật nhân sự thành công",
      data: updatedUser,
    });
  } catch (error: any) {
    console.error("Lỗi cập nhật nhân sự bởi admin:", error);
    res.status(400).json({
      message: error.message || "Lỗi không xác định khi cập nhật nhân sự",
    });
  }
};

const putUpdateStaffStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await updateStaffStatus(id);
    return res.status(200).json({
      message: "Xóa nhân sự thành công",
      data: user,
    });
  } catch (error: any) {
    return res.status(400).json({
      message: error.message || "Lỗi khi xóa nhân sự",
    });
  }
};

//chung
const getDoctorsByDepartmentId = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const doctors = await findDoctorsByDepartmentID(id);
    res.status(200).json({ data: doctors });
    return;
  } catch (error) {
    console.error("Error fetching work schedules:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

export {
  postDeleteUser,
  getViewUserByID,
  putUpdateUser,
  putUpdatePassword,
  getAllUsers,
  getDepartmentHeads,
  getSearchUser,
  getAllDoctors,
  postCreateUser,
  putUpdateStaffAccount,
  putDeactivateStaffAccount,
  postCreateStaff,
  putUpdateStaff,
  putUpdateStaffStatus,
  getDoctorsByDepartmentId,
};
