// services/ktvxetnghiem.service.js
import getConnection from "config/connect.mongo";
import "dotenv/config";
import PhieuXetNghiem from "models/PhieuXetNghiem";
import CoSoVatChat from "models/CoSoVatChat";
import TrangThietBi from "models/TrangthietBi";

const fetchAllTests = async () => {
    const tests = await PhieuXetNghiem.find()
      .populate("benhNhanId", "fullName dateOfBirth address") // lấy tên bệnh nhân
      .populate("bacSiChiDinhId", "fullName") // lấy tên bác sĩ
      .populate("danhSachXetNghiem.danhMucXetNghiemId", "tenXetNghiem")
      // .populate("coSoVatChatId", "ten loai viTri")
      // .populate("trangThietBiId", "ten maThietBi loai trangThai")
      .sort({ ngayChiDinh: -1 });

    // Trả về kết quả
    return tests;
};

const updateTestStatus = async (
  phieuId: string, 
  trangThaiMoi: string
) => {
  // kiểm tra trạng thái hợp lệ
  const validStatus = ["cho_ket_qua", "dang_thuc_hien", "hoan_thanh", "huy"];
  if (!validStatus.includes(trangThaiMoi)) {
    throw new Error("Trạng thái không hợp lệ");
  }

  const updated = await PhieuXetNghiem.findByIdAndUpdate(
    phieuId,
    { trangThai: trangThaiMoi, ngayTraKetQua: trangThaiMoi === "hoan_thanh" ? new Date() : undefined },
    { new: true }
  )
    .populate("benhNhanId", "fullName dateOfBirth address")
    .populate("bacSiChiDinhId", "fullName")
    .populate("danhSachXetNghiem.danhMucXetNghiemId", "tenXetNghiem")
    // .populate("coSoVatChatId", "ten loai viTri")
    // .populate("trangThietBiId", "ten maThietBi loai trangThai");

  return updated;
};

const updateTestResults = async (
  phieuId, 
  danhSachMoi, 
  userId,
  // coSoVatChatId, 
  // trangThietBiId
) => {
  const phieu = await PhieuXetNghiem.findById(phieuId);
  if (!phieu) throw new Error("Không tìm thấy phiếu xét nghiệm");

  // Duyệt danh sách cần cập nhật
  for (const item of danhSachMoi) {
    const xetNghiem = phieu.danhSachXetNghiem.id(item._id);
    if (xetNghiem) {
      xetNghiem.ketQua = item.ketQua || xetNghiem.ketQua;
      xetNghiem.ghiChu = item.ghiChu || xetNghiem.ghiChu;
      xetNghiem.nguoiNhapKetQuaId = userId;
      xetNghiem.ngayNhapKetQua = new Date();
    }
  }

  // cập nhật phòng + thiết bị
  // if (coSoVatChatId) phieu.coSoVatChatId = coSoVatChatId;
  // if (trangThietBiId) phieu.trangThietBiId = trangThietBiId;
  
  // Nếu tất cả đã có kết quả thì chuyển trạng thái
  if (phieu.danhSachXetNghiem.every((x) => x.ketQua && x.ketQua.trim() !== "")) {
    phieu.trangThai = "hoan_thanh";
    phieu.ngayTraKetQua = new Date();
  } else {
    phieu.trangThai = "dang_thuc_hien";
  }

  await phieu.save();

  return phieu.populate([
    { path: "benhNhanId", select: "fullName dateOfBirth address" },
    { path: "bacSiChiDinhId", select: "fullName" },
    { path: "danhSachXetNghiem.danhMucXetNghiemId", select: "tenXetNghiem" },
    // { path: "coSoVatChatId", select: "ten loai viTri" },
    // { path: "trangThietBiId", select: "ten maThietBi loai trangThai" },
  ]);
};

const getAllCoSoVatChat = async () => {
  return CoSoVatChat.find({ trangThai: "DANG_HOAT_DONG" });
};

const getAllTrangThietBi = async () => {
  return TrangThietBi.find({ trangThai: "SAN_SANG" })
    .populate("coSoVatChat", "ten loai viTri"); // đúng
};

export { 
  fetchAllTests,
  updateTestStatus,
  updateTestResults,
  getAllCoSoVatChat,
  getAllTrangThietBi,
};
