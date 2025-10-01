import ImagingDiagnosticItem from "models/ImagingDiagnosticItem";
import mongoose from "mongoose";

const populateOptions = [
  { path: "imagingFormId" },
  { path: "imagingCategoryId", select: "name modality bodyPart price" },
  { path: "resultEnteredBy", select: "fullName email" },
];

const findAllItems = async () => {
  return await ImagingDiagnosticItem.find()
    .populate(populateOptions)
    .sort({ createdAt: -1 })
    .lean();
};

const createItem = async (data: any) => {
  const item = new ImagingDiagnosticItem(data);
  return await item.save();
};

const updateItemResult = async (
  itemId: string, 
  dto: any, 
  userId: string
) => {
  const item = await ImagingDiagnosticItem.findById(itemId);
  if (!item) throw new Error("Không tìm thấy hạng mục chẩn đoán");

  item.result = dto.result || item.result;
  item.conclusion = dto.conclusion || item.conclusion;
  item.clinicalDiagnosis = dto.clinicalDiagnosis || item.clinicalDiagnosis;

  if (dto.images && dto.images.length > 0) {
    item.images = dto.images; // danh sách URL ảnh
  }

  if (dto.attachments && dto.attachments.length > 0) {
    item.attachments = dto.attachments; // danh sách file tài liệu
  }

  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    item.resultEnteredBy = new mongoose.Types.ObjectId(userId);
  }
  item.performedAt = new Date();

  await item.save();
  return item.populate(populateOptions);
};

export { findAllItems, createItem, updateItemResult };
