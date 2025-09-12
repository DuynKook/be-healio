import { NextFunction, Request, Response } from "express";
import "dotenv/config"; // sử dụng dotenv để quản lý biến môi trường
import {
  layTatCaPhieuChanDoan,
  capNhatTrangThaiPhieuChanDoan,
  capNhatKetQuaChanDoan,
} from "../../services/ktvchandoanhinhanh/ktvchandoanhinhanh.services";

// Lấy tất cả phiếu chẩn đoán
const getAllPhieuChanDoan = async (req: Request, res: Response) => {
  try {
    const phieuChanDoanList = await layTatCaPhieuChanDoan();
    return res.status(200).json({
      success: true,
      data: phieuChanDoanList,
    });
  } catch (err) {
    console.error("Lỗi lấy phiếu chẩn đoán:", err.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy phiếu chẩn đoán",
    });
  }
};

const updateTrangThaiPhieuChanDoan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // id phiếu
    const { trangThai } = req.body;

    const phieu = await capNhatTrangThaiPhieuChanDoan(id, trangThai);

    if (!phieu) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy phiếu xét nghiệm" });
    }

    res.json({ message: "Cập nhật trạng thái thành công", data: phieu });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateKetQuaChanDoan = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // id phiếu
    const { danhSachChanDoan } = req.body;
    const userId = (req as any).user?._id; // nếu middleware auth có set user

    if (!userId) {
      return res
        .status(401)
        .json({ message: "Không xác định được người nhập kết quả" });
    }

    const phieu = await capNhatKetQuaChanDoan(
      id,
      danhSachChanDoan,
      userId
      // coSoVatChatId,
      // trangThietBiId
    );

    res.json({
      message: "Cập nhật kết quả xét nghiệm thành công",
      data: phieu,
    });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// const fetchCoSoVatChat = async (req: Request, res: Response) => {
//   try {
//     const data = await getAllCoSoVatChat();
//     res.json({ data });
//   } catch (err: any) {
//     res.status(500).json({ message: err.message });
//   }
// };

// const fetchTrangThietBi = async (req: Request, res: Response) => {
//   try {
//     const data = await getAllTrangThietBi();
//     res.json({ data });
//   } catch (err: any) {
//     res.status(500).json({ message: err.message });
//   }
// };

export {
  getAllPhieuChanDoan,
  updateTrangThaiPhieuChanDoan,
  updateKetQuaChanDoan,
  // capNhatKetQuaXetNghiem,
  // fetchCoSoVatChat,
  // fetchTrangThietBi,
};
