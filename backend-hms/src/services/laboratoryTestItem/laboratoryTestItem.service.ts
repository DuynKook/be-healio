import LaboratoryTestItem from "models/LaboratoryTestItem";
import mongoose from "mongoose";

const populateOptions = [
  { path: "laboratoryTestRecordId" },
  {
    path: "laboratoryTestCategoryId",
    select: "group name unit referenceRange price",
  },
  { path: "resultEnteredBy", select: "fullName email" },
];

// Lấy tất cả
const findAllLaboratoryTestItems = async () => {
  return await LaboratoryTestItem.find()
    .populate(populateOptions)
    .sort({ createdAt: -1 })
    .lean();
};

// Lấy theo ID
const findLaboratoryTestItemById = async (id: string) => {
  return await LaboratoryTestItem.findById(id).populate(populateOptions);
};

// Tạo mới
const createLaboratoryTestItem = async (dto: any) => {
  const item = new LaboratoryTestItem(dto);
  return await item.save();
};

// Cập nhật kết quả
const updateLaboratoryTestItemResult = async (
  itemId: string,
  data: any,
  userId: string
) => {
  const item = await LaboratoryTestItem.findById(itemId);
  if (!item) throw new Error("Không tìm thấy hạng mục xét nghiệm");

  item.result = data.result || item.result;
  item.note = data.note || item.note;

  if (data.attachments && data.attachments.length > 0) {
    item.attachments = data.attachments; // danh sách file tài liệu
  }

  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    item.resultEnteredBy = new mongoose.Types.ObjectId(userId);
  }
  item.resultEntryDate = new Date();

  await item.save();
  return item.populate(populateOptions);
};

export {
  findAllLaboratoryTestItems,
  findLaboratoryTestItemById,
  createLaboratoryTestItem,
  updateLaboratoryTestItemResult,
};
