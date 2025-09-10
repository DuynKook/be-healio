import { NextFunction, Request, Response } from "express";
import "dotenv/config";
import {
  getPhieuChanDoan,
  getPhieuKhamBenh,
  getPhieuXetNgiem,
  updatePaymentStatus,
} from "src/services/ketoan/ketoan.services";

const getDanhSachPhieuKhamBenh = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const phieuKhamBenh = await getPhieuKhamBenh();
    res.status(200).json(phieuKhamBenh);
  } catch (error) {
    console.error("Error fetching medications:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getDanhSachPhieuXetNghiem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const phieuXetNghiem = await getPhieuXetNgiem();
    res.status(200).json(phieuXetNghiem);
  } catch (error) {
    console.error("Error fetching medications:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const getDanhSachPhieuChanDoanHinhAnh = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const phieuChanDoanHinhAnh = await getPhieuChanDoan();
    res.status(200).json(phieuChanDoanHinhAnh);
  } catch (error) {
    console.error("Error fetching medications:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const postCapNhatThanhToan = async (req: Request, res: Response) => {
  try {
    const { type, id, status } = req.body;
    if (!type || !id || !status) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    const updated = await updatePaymentStatus(type, id, status);
    res.status(200).json({ message: "Cập nhật thành công", data: updated });
  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export {
  getDanhSachPhieuChanDoanHinhAnh,
  getDanhSachPhieuKhamBenh,
  getDanhSachPhieuXetNghiem,
  postCapNhatThanhToan,
};
