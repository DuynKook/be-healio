import { NextFunction, Request, Response } from "express";
import bcrypt from 'bcrypt'; // sử dụng bcrypt để mã hóa mật khẩu
import jwt from 'jsonwebtoken'
import 'dotenv/config'; // sử dụng dotenv để quản lý biến môi trường
import { ACCOUNT_TYPE } from "config/constants";
import { getListDepartment, getListDoctor, getListPosition, createDepartment, createPosition, 
  updateDepartment, updatePosition, getListUser, createUserByAdmin, updateUserByAdmin, getListRole, searchUserByName} from "services/admin/admin.services";

// Xem thông tin user
const getAllUser = async (req: Request, res: Response) => {
  try {
    const user = await getListUser(); 
    res.status(200).json({data: user}); 
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
} 

const postUserByAdmin = async (req: Request, res: Response) => {
  try {
    const {
      fullName,
      username,
      password,
      email,
      phone,
      accountType,
      roleId,
      address,
      dateOfBirth,
      gender,
      departmentId,
      positionId,
      avatar,
      price,
    } = req.body;
    // Tạo user
    await createUserByAdmin(
      fullName,
      username,
      password,
      email,
      phone,
      accountType,
      roleId,
      address,
      dateOfBirth,
      gender,
      departmentId,
      positionId,
      avatar,
      price
    );
    res.status(201).json({ message: "Tạo user thành công" });
  } catch (error: any) {
    console.error("Lỗi tạo user bởi admin:", error);
    return res.status(400).json({ message: error.message || "Lỗi server." });
  }
};

const putUpdateUserByAdmin = async (req: Request, res: Response) => {
  try {
    const {
      id,
      fullName,
      gender,
      dateOfBirth,
      phone,
      email,
      address,
      avatar,
      price,
      positionId,
      departmentId,
      roleId,
    } = req.body;

    const parsedGender =
      gender === "true" || gender === true
        ? true
        : gender === "false" || gender === false
        ? false
        : undefined;

    await updateUserByAdmin(
      id,
      fullName,
      parsedGender,
      dateOfBirth ? new Date(dateOfBirth) : undefined,
      phone,
      email,
      address,
      avatar,
      price !== undefined && price !== null ? Number(price) : undefined,
      Array.isArray(positionId) ? positionId : positionId ? [positionId] : [],
      Array.isArray(departmentId) ? departmentId : departmentId ? [departmentId] : [],
      roleId
    );

    res.status(200).json({ message: "Cập nhật người dùng thành công" });
  } catch (error: any) {
    console.error("Lỗi cập nhật người dùng bởi admin:", error);
    res.status(400).json({
      message: error.message || "Lỗi không xác định khi cập nhật người dùng",
    });
  }
};

// Xem thông tin chuyên khoa
const getDepartment = async (req: Request, res: Response) => {
  try {
    const departments = await getListDepartment(); // Lấy danh sách phòng ban từ service

    res.status(200).json({data: departments}); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const postCreateDepartment = async (req: Request, res: Response) => {
  try {
    const { name, image, description } = req.body;
    const result = await createDepartment({ name, image, description });
    res.status(201).json({ data: result, message: "Department created" });
  } catch (error) {
    console.error("Error creating department:", error);
    res.status(500).send("Internal Server Error");
  }
};

const putUpdateDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, image, description, status } = req.body;
    const updateData = { name, image, description, status };
    const updated = await updateDepartment(id, updateData);
    res.status(200).json({ data: updated, message: "Department updated" });
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).send("Internal Server Error");
  }
};

const getPosition = async (req: Request, res: Response) => {
  try {
    const positions = await getListPosition(); // Lấy danh sách vị trí từ service
    res.status(200).json({data: positions}); // Gửi response về client
    return;
  }catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
    }
}

const postCreatePosition = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const result = await createPosition({ name, description });
    res.status(201).json({ data: result, message: "Position created" });
  } catch (error) {
    console.error("Error creating position:", error);
    res.status(500).send("Internal Server Error");
  }
};

const putUpdatePosition = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const updateData = { name, description };
    const updated = await updatePosition(id, updateData);
    res.status(200).json({ data: updated, message: "Position updated" });
  } catch (error) {
    console.error("Error updating position:", error);
    res.status(500).send("Internal Server Error");
  }
};

const getAllDoctors = async (req: Request, res: Response) => {
  try {
    const doctors = await getListDoctor(); // Lấy danh sách bác sĩ từ service
    res.status(200).json({data: doctors}); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
} 

const getRole = async (req: Request, res: Response) => {
  try {
    const roles = await getListRole(); // Lấy danh sách vai trò từ service

    res.status(200).json({data: roles}); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getSearchUserByName = async (req: Request, res: Response) => {
  try {
    const { name } = req.query;
    if (!name || typeof name !== "string") {
      return res.status(400).json({ message: "Thiếu hoặc sai tên cần tìm" });
    }

    const users = await searchUserByName(name);
    res.status(200).json({ data: users });
  } catch (error: any) {
    console.error("Lỗi tìm user theo tên:", error);
    res.status(500).json({ message: error.message || "Lỗi server" });
  }
};

export {
    getDepartment,
    getPosition,
    getAllDoctors,
    postCreateDepartment,
    postCreatePosition,
    putUpdateDepartment,
    putUpdatePosition,
    getAllUser,
    postUserByAdmin,
    putUpdateUserByAdmin,
    getRole,
    getSearchUserByName,
};
