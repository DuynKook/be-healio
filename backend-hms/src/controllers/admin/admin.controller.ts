import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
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

const postCreateUser = async (req: Request, res: Response) => {
  try {
    const { userId, username, password } = req.body;
    // Tạo user
    const updatedUser = await taoTaiKhoanChoNhanSu(userId, username, password);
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

const putCapNhatTaiKhoan = async (req: Request, res: Response) => {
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
    const updatedUser = await capNhatTaiKhoan(id, updateData);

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

const updateTrangThaiTaiKhoan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await capNhatTrangThaiTaiKhoan(id);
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
      message: topic.isactive ? "Chủ đề đã được kích hoạt" : "Chủ đề đã bị ẩn",
    });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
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

export {
  getAllDoctors,
  getAllUser,
  postCreateUser,
  putCapNhatTaiKhoan,
  getVaiTro,
  postCreateVaiTro,
  putUpdateVaiTro,
  deleteVaiTro,
  getSearchUser,
  getBaiViet,
  postCreateBaiViet,
  putUpdateBaiViet,
  updateTrangThaiTaiKhoan,
  updateTrangThaiXuatBan,
  getArticleTopics,
  createArticleTopic,
  updateArticleTopic,
  toggleArticleTopic,
};
