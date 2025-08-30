import getConnection from "config/connect.mongo";
import "dotenv/config";
import LaboratoryTestRecord from "models/LaboratoryTestRecord";
import Facility from "models/Facility";
import MedicalEquipment from "models/MedicalEquipment";

const fetchAllTests = async () => {
  const tests = await LaboratoryTestRecord.find()
    .populate("patientId", "fullName dateOfBirth address")
    .populate("orderingDoctorId", "fullName")
    .populate("testItems.laboratoryTestCategoryId", "name")
    .sort({ orderDate: -1 });

  return tests;
};

const updateTestStatus = async (phieuId: string, trangThaiMoi: string) => {
  const validStatus = ["pending_result", "in_progress", "completed", "cancelled"];
  if (!validStatus.includes(trangThaiMoi)) {
    throw new Error("Invalid status");
  }

  const updated = await LaboratoryTestRecord.findByIdAndUpdate(
    phieuId,
    {
      status: trangThaiMoi,
      resultDate: trangThaiMoi === "completed" ? new Date() : undefined,
    },
    { new: true }
  )
    .populate("patientId", "fullName dateOfBirth address")
    .populate("orderingDoctorId", "fullName")
    .populate("testItems.laboratoryTestCategoryId", "name");

  return updated;
};

const updateTestResults = async (
  phieuId,
  danhSachMoi,
  userId
  // coSoVatChatId,
  // trangThietBiId
) => {
  const phieu = await LaboratoryTestRecord.findById(phieuId);
  if (!phieu) throw new Error("Không tìm thấy phiếu xét nghiệm");

  // Duyệt danh sách cần cập nhật
  for (const item of danhSachMoi) {
    const xetNghiem = phieu.testItems.id(item._id);
    if (xetNghiem) {
      xetNghiem.result = item.result || xetNghiem.result;
      xetNghiem.note = item.note || xetNghiem.note;
      xetNghiem.resultEnteredBy = userId;
      xetNghiem.resultEntryDate = new Date();
    }
  }

  // cập nhật phòng + thiết bị
  // if (coSoVatChatId) phieu.coSoVatChatId = coSoVatChatId;
  // if (trangThietBiId) phieu.trangThietBiId = trangThietBiId;

  // Nếu tất cả đã có kết quả thì chuyển trạng thái
  if (
    phieu.testItems.every((x) => x.result && x.result.trim() !== "")
  ) {
    phieu.status = "completed";
    phieu.resultDate = new Date();
  } else {
    phieu.status = "in_progress";
  }

  await phieu.save();

  return phieu.populate([
    { path: "patientId", select: "fullName dateOfBirth address" },
    { path: "orderingDoctorId", select: "fullName" },
    { path: "testItems.laboratoryTestCategoryId", select: "name" },
    // { path: "coSoVatChatId", select: "ten loai viTri" },
    // { path: "trangThietBiId", select: "ten maThietBi loai trangThai" },
  ]);
};

const getAllCoSoVatChat = async () => {
  return Facility.find({ status: "IN_USE" });
};

const getAllTrangThietBi = async () => {
  return MedicalEquipment.find({ status: "IN_USE" }).populate(
    "facility",
    "name type location"
  ); // đúng
};

export {
  fetchAllTests,
  updateTestStatus,
  updateTestResults,
  getAllCoSoVatChat,
  getAllTrangThietBi,
};
