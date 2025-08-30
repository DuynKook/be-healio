import { NextFunction, Request, Response } from "express";
import dayjs from "dayjs";

import "dotenv/config";
import {
  cancelCoSoVatChat,
  copyWorkSchedule,
  createCoSoVatChat,
  createTrangThietBi,
  getCaLamViec,
  getCoSoVatChat,
  getDanhSachBacSiByKhoa,
  getDanhSachBenhNhanByChuyenKhoa,
  getLichLamViecNhanVienTheoTuan,
  getTrangThietBi,
  huyTrangThietBi,
  phanCongLichLamViecTheoThang,
  updateCoSoVatChat,
  updateTrangThietBi,
} from "services/truongkhoa/truongkhoa.services";

const getListBacSiByKhoa = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { khoaId } = req.params;
  try {
    const bacSiList = await getDanhSachBacSiByKhoa(khoaId);
    res.status(200).json({ data: bacSiList });
    return;
  } catch (error) {
    console.error("Error viewing user:", error);
    res.status(500).send("Internal Server Error");
    return;
  }
};

const getBenhNhanByChuyenKhoa = async (req, res) => {
  try {
    const { departmentId } = req.params;
    if (!departmentId) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu departmentId" });
    }

    const data = await getDanhSachBenhNhanByChuyenKhoa(departmentId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const themTrangThietBi = async (req: Request, res: Response) => {
  try {
    const device = await createTrangThietBi(req.body);
    res.status(200).json({
      success: true,
      message: "Thêm trang thiết bị thành công",
      data: device,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi thêm trang thiết bị",
      error: error.message,
    });
  }
};

const getDanhSachThietBi = async (req: Request, res: Response) => {
  try {
    const data = await getTrangThietBi();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const taoCoSoVatChat = async (req: Request, res: Response) => {
  try {
    const newCSVC = await createCoSoVatChat(req.body);
    res.status(201).json({
      success: true,
      message: "Tạo cơ sở vật chất thành công",
      data: newCSVC,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo cơ sở vật chất",
      error: error.message,
    });
  }
};

const layDanhSachCoSoVatChat = async (req: Request, res: Response) => {
  try {
    const data = await getCoSoVatChat();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const capNhatTrangThietBi = async (req, res) => {
  try {
    const device = await updateTrangThietBi(req.params.id, req.body);
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const huyThietBi = async (req, res) => {
  try {
    const device = await huyTrangThietBi(req.params.id);
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const capNhatCoSoVatChat = async (req, res) => {
  try {
    const csvc = await updateCoSoVatChat(req.params.id, req.body);
    res.json({ success: true, data: csvc });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const huyCoSoVatChat = async (req, res) => {
  try {
    const csvc = await cancelCoSoVatChat(req.params.id);
    res.json({ success: true, data: csvc });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getDanhSachCaLamViec = async (req: Request, res: Response) => {
  try {
    const data = await getCaLamViec();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const phanCongLichLamViecNhanVienTheoThang = async (
  req: Request,
  res: Response
) => {
  try {
    const { assignments } = req.body;
    const results = await phanCongLichLamViecTheoThang(assignments);

    return res.status(200).json({
      success: true,
      message: "Phân công lịch làm việc thành công",
      data: results,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Phân công thất bại",
    });
  }
};

const getLichLamViecTheoTuan = async (req: Request, res: Response) => {
  try {
    const weekOffset = Number(req.query.weekOffset || 0); // mặc định = tuần này
    const result = await getLichLamViecNhanVienTheoTuan(weekOffset);

    return res.status(200).json({ success: true, ...result });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const copyLichThangSau = async (req: Request, res: Response) => {
  try {
    const { sourceYear, sourceMonth, targetYear, targetMonth } = req.body;

    const count = await copyWorkSchedule(
      sourceYear,
      sourceMonth,
      targetYear,
      targetMonth
    );

    return res.status(200).json({
      success: true,
      message: `Đã sao chép ${count} lịch từ ${sourceMonth}/${sourceYear} sang ${targetMonth}/${targetYear}`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export {
  getListBacSiByKhoa,
  getBenhNhanByChuyenKhoa,
  themTrangThietBi,
  getDanhSachThietBi,
  taoCoSoVatChat,
  layDanhSachCoSoVatChat,
  capNhatCoSoVatChat,
  huyCoSoVatChat,
  capNhatTrangThietBi,
  huyThietBi,
  getDanhSachCaLamViec,
  phanCongLichLamViecNhanVienTheoThang,
  getLichLamViecTheoTuan,
  copyLichThangSau,
};
