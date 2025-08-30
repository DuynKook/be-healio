import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  getListDepartment,
  getListDoctor,
  getListPosition,
  createDepartment,
  createPosition,
  updateDepartment,
  updatePosition,
  getListUser,
  createUserByAdmin,
  updateUserByAdmin,
  getListRole,
  searchUser,
  capNhatTrangThaiChucVu,
  capNhatTrangThaiChuyenKhoa,
  layVaiTro,
  themVaiTro,
  capNhatVaiTro,
  capNhatTrangThaiVaiTro,
  layBaiViet,
  themBaiViet,
  capNhatBaiViet,
  capNhatTrangThaiNhanSu,
  capNhatTrangThaiXuatBan,
  layTatCaBenhNhan,
  layChuDeBaiViet,
  themChuDeBaiViet,
  capNhatChuDeBaiViet,
  capNhatTrangThaiChuDe,
  layTatCaLichHen,
} from "services/admin/admin.services";

// Xem thông tin user
const getAllUser = async (req: Request, res: Response) => {
  try {
    const user = await getListUser();
    res.status(200).json({ data: user });
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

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
      description,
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
      description
    );
    res.status(201).json({ success: true, message: "Tạo nhân sự thành công" });
  } catch (error: any) {
    console.error("Lỗi tạo user bởi admin:", error);
    return res.status(400).json({ message: error.message || "Lỗi server." });
  }
};

const putUpdateUserByAdmin = async (req: Request, res: Response) => {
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
      positionId: Array.isArray(positionId)
        ? positionId
        : positionId
        ? [positionId]
        : [],
      departmentId: Array.isArray(departmentId)
        ? departmentId
        : departmentId
        ? [departmentId]
        : [],
      roleId,
      description,
      status,
    };

    // Gọi hàm mới
    const updatedUser = await updateUserByAdmin(id, updateData);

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

// Xem thông tin chuyên khoa
const getDepartment = async (req: Request, res: Response) => {
  try {
    const departments = await getListDepartment(); // Lấy danh sách phòng ban từ service

    res.status(200).json({ data: departments }); // Gửi response về client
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

const deleteDepartmentController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await capNhatTrangThaiChuyenKhoa(id);
    res.status(200).json({
      message: "Xóa chuyên khoa thành công!",
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      message: err.message || "Xóa thất bại!",
    });
  }
};

const getPosition = async (req: Request, res: Response) => {
  try {
    const positions = await getListPosition(); // Lấy danh sách vị trí từ service
    res.status(200).json({ data: positions }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const postCreatePosition = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const result = await createPosition({ name, description });
    res.status(201).json({ data: result, message: "Thêm chức vụ thành công" });
  } catch (error) {
    console.error("Error creating position:", error);
    res.status(500).send("Internal Server Error");
  }
};

const putUpdatePosition = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;
    const updateData = { name, description, status };
    const updated = await updatePosition(id, updateData);
    res
      .status(200)
      .json({ data: updated, message: "Cập nhật chức vụ thành công" });
  } catch (error) {
    console.error("Error updating position:", error);
    res.status(500).send("Internal Server Error");
  }
};

const deletePositionController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await capNhatTrangThaiChucVu(id);
    res.status(200).json({
      message: "Xóa chức vụ thành công!",
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      message: err.message || "Xóa thất bại!",
    });
  }
};

const getAllDoctors = async (req: Request, res: Response) => {
  try {
    const doctors = await getListDoctor(); // Lấy danh sách bác sĩ từ service
    res.status(200).json({ data: doctors }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing doctors:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getVaiTro = async (req: Request, res: Response) => {
  try {
    const roles = await layVaiTro(); // Lấy danh sách vai trò từ service

    res.status(200).json({ data: roles }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const postCreateVaiTro = async (req: Request, res: Response) => {
  try {
    const { roleName, description } = req.body;
    const result = await themVaiTro({ roleName, description });
    res.status(201).json({ data: result, message: "Vai trò tạo thành công" });
  } catch (error) {
    console.error("Error creating department:", error);
    res.status(500).send("Internal Server Error");
  }
};

const putUpdateVaiTro = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { roleName, description, status } = req.body;
    const updateData = { roleName, description, status };
    const updated = await capNhatVaiTro(id, updateData);
    res
      .status(200)
      .json({ data: updated, message: "Cập nhật vai trò thành công" });
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).send("Internal Server Error");
  }
};

const deleteVaiTro = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await capNhatTrangThaiVaiTro(id);
    res.status(200).json({
      message: "Xóa vai trò thành công!",
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({
      message: err.message || "Xóa thất bại!",
    });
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

const getBaiViet = async (req: Request, res: Response) => {
  try {
    const article = await layBaiViet(); // Lấy danh sách vai trò từ service
    res.status(200).json({ data: article }); // Gửi response về client
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

// Thêm bài viết
const postCreateBaiViet = async (req: Request, res: Response) => {
  try {
    const article = await themBaiViet(req.body);
    res.status(201).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// Cập nhật bài viết
const putUpdateBaiViet = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const article = await capNhatBaiViet(id, req.body);
    if (!article)
      return res
        .status(404)
        .json({ success: false, message: "Bài viết không tồn tại" });
    res.json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

const updateTrangThaiXuatBan = async (req: Request, res: Response) => {
  try {
    const article = await capNhatTrangThaiXuatBan(req.params.id);
    res.status(200).json({
      success: true,
      data: article,
      message: article.isPublished
        ? "Bài viết đã được xuất bản"
        : "Bài viết đã ẩn",
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const updateTrangThaiNhanSu = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await capNhatTrangThaiNhanSu(id);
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

// Lấy danh sách chủ đề
const getArticleTopics = async (req: Request, res: Response) => {
  try {
    const topics = await layChuDeBaiViet();
    res.status(200).json({ success: true, data: topics });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Thêm chủ đề
const createArticleTopic = async (req: Request, res: Response) => {
  try {
    const topic = await themChuDeBaiViet(req.body);
    res
      .status(201)
      .json({ success: true, data: topic, message: "Thêm chủ đề thành công" });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Cập nhật chủ đề
const updateArticleTopic = async (req: Request, res: Response) => {
  try {
    const topic = await capNhatChuDeBaiViet(req.params.id, req.body);
    res
      .status(200)
      .json({
        success: true,
        data: topic,
        message: "Cập nhật chủ đề thành công",
      });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Bật/Tắt chủ đề
const toggleArticleTopic = async (req: Request, res: Response) => {
  try {
    const topic = await capNhatTrangThaiChuDe(req.params.id);
    res.status(200).json({
      success: true,
      data: topic,
      message: topic.isActive ? "Chủ đề đã được kích hoạt" : "Chủ đề đã bị ẩn",
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getPatientProfiles = async (req: Request, res: Response) => {
  try {
    const profiles = await layTatCaBenhNhan();
    res.status(200).json({ success: true, data: profiles });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllLichHen = async (req: Request, res: Response) => {
  try {
    const lich = await layTatCaLichHen();
    res.status(200).json({ success: true, data: lich });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  getDepartment,
  getPosition,
  getAllDoctors,
  postCreateDepartment,
  postCreatePosition,
  putUpdateDepartment,
  deleteDepartmentController,
  putUpdatePosition,
  deletePositionController,
  getAllUser,
  postUserByAdmin,
  putUpdateUserByAdmin,
  getVaiTro,
  postCreateVaiTro,
  putUpdateVaiTro,
  deleteVaiTro,
  getSearchUser,
  getBaiViet,
  postCreateBaiViet,
  putUpdateBaiViet,
  updateTrangThaiNhanSu,
  updateTrangThaiXuatBan,
  getPatientProfiles,
  getArticleTopics,
  createArticleTopic,
  updateArticleTopic,
  toggleArticleTopic,
  getAllLichHen,
};
