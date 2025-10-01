import { Request, Response } from "express";
import {
  createRole,
  findAllRoles,
  updateRoleById,
  updateRoleStatus,
  searchRoles
} from "services/role/role.service";

// Lấy danh sách vai trò
const getAllRoles = async (req: Request, res: Response) => {
  try {
    const roles = await findAllRoles();
    res.status(200).json({ data: roles });
  } catch (error) {
    console.error("Error getAllRoles:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Thêm vai trò mới
const postCreateRole = async (req: Request, res: Response) => {
  try {
    const { roleName, description } = req.body;
    const result = await createRole({ roleName, description });
    res.status(201).json({ data: result, message: "Tạo vai trò thành công" });
  } catch (error) {
    console.error("Error postCreateRole:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Cập nhật vai trò
const putUpdateRole = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { roleName, description, status } = req.body;
    const updateData = { roleName, description, status };
    const updated = await updateRoleById(id, updateData);
    res
      .status(200)
      .json({ data: updated, message: "Cập nhật vai trò thành công" });
  } catch (error) {
    console.error("Error putUpdateRole:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Xóa (chuyển trạng thái) vai trò
const deleteRole = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await updateRoleStatus(id);
    res.status(200).json({ message: "Xóa vai trò thành công!", data: result });
  } catch (err: any) {
    res.status(400).json({ message: err.message || "Xóa thất bại!" });
  }
};

const getSearchRole = async (req: Request, res: Response) => {
  try {
    const { keyword } = req.query;
    if (!keyword || typeof keyword !== "string") {
      return res
        .status(400)
        .json({ message: "Thiếu hoặc sai từ khóa tìm kiếm" });
    }

    const roles = await searchRoles(keyword);
    res.status(200).json({ data: roles });
  } catch (error: any) {
    console.error("Lỗi tìm role:", error);
    res.status(500).json({ message: error.message || "Lỗi server" });
  }
};

export { getAllRoles, postCreateRole, putUpdateRole, deleteRole, getSearchRole };
