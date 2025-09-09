// services/ktvxetnghiem.service.js
import getConnection from "config/connect.mongo";
import "dotenv/config";
import ImagingDiagnosticForm from "models/ImagingDiagnosticForm";
// import CoSoVatChat from "models/CoSoVatChat";
// import TrangThietBi from "models/TrangthietBi";

const layTatCaPhieuChanDoan = async () => {
  const chanDoan = await ImagingDiagnosticForm.find()
    .populate("patientId", "fullName dateOfBirth address")
    .populate("orderingDoctorId", "fullName")
    .populate("imagingOrderList.imagingCategoryId", "name modality bodyPart")
    // .populate("coSoVatChatId", "ten loai viTri")
    // .populate("trangThietBiId", "ten maThietBi loai trangThai")
    .sort({ orderDate: -1 });
  return chanDoan;
};

const capNhatTrangThaiPhieuChanDoan = async (
  medicalExaminationId: string,
  trangThaiMoi: string
) => {
  // kiểm tra trạng thái hợp lệ
  const validStatus = [
    "pending_RESULT",
    "in_progress",
    "completed",
    "cancelled",
  ];
  if (!validStatus.includes(trangThaiMoi)) {
    throw new Error("Trạng thái không hợp lệ");
  }

  const updated = await ImagingDiagnosticForm.findByIdAndUpdate(
    medicalExaminationId,
    {
      status: trangThaiMoi,
      performedAt: trangThaiMoi === "completed" ? new Date() : undefined,
    },
    { new: true }
  )
    .populate("patientId", "fullName dateOfBirth address")
    .populate("orderingDoctorId", "fullName")
    .populate("imagingOrderList.imagingCategoryId", "name modality bodyPart");
  // .populate("coSoVatChatId", "ten loai viTri")
  // .populate("trangThietBiId", "ten maThietBi loai trangThai");

  return updated;
};

const capNhatKetQuaChanDoan = async (
  phieuId,
  danhSachMoi,
  userId
  // coSoVatChatId,
  // trangThietBiId
) => {
  const phieu = await ImagingDiagnosticForm.findById(phieuId);
  if (!phieu) throw new Error("Không tìm thấy phiếu chẩn đoán");

  // Duyệt danh sách cần cập nhật
  for (const item of danhSachMoi) {
    const order = phieu.imagingOrderList.find(
      (o: any) => o._id.toString() === item._id.toString()
    );
    if (order) {
      order.result = item.result || order.result;
      order.conclusion = item.conclusion || order.conclusion;
      if (item.images && item.images.length > 0) {
        order.images = item.images; // mảng string (đường dẫn file đã upload)
      }
      order.resultEnteredBy = userId;
      order.performedAt = new Date();
    }
  }

  // cập nhật phòng + thiết bị
  // if (coSoVatChatId) phieu.coSoVatChatId = coSoVatChatId;
  // if (trangThietBiId) phieu.trangThietBiId = trangThietBiId;

  // Nếu tất cả đã có kết quả thì chuyển trạng thái
  if (phieu.imagingOrderList.every((x) => x.result && x.result.trim() !== "")) {
    phieu.status = "completed";
  } else {
    phieu.status = "in_progress";
  }

  await phieu.save();

  return phieu.populate([
    { path: "patientId", select: "fullName dateOfBirth address" },
    { path: "orderingDoctorId", select: "fullName" },
    {
      path: "imagingOrderList.imagingCategoryId",
      select: "name modality bodyPart",
    },
  ]);
};

// const getAllCoSoVatChat = async () => {
//   return CoSoVatChat.find({ trangThai: "DANG_HOAT_DONG" });
// };

// const getAllTrangThietBi = async () => {
//   return TrangThietBi.find({ trangThai: "SAN_SANG" })
//     .populate("coSoVatChat", "ten loai viTri"); // đúng
// };

export {
  layTatCaPhieuChanDoan,
  capNhatTrangThaiPhieuChanDoan,
  capNhatKetQuaChanDoan,
  // getAllCoSoVatChat,
  // getAllTrangThietBi,
};
