import getConnection from "config/connect.mongo";
import ImagingDiagnosticCategory from "models/ImagingDiagnosticCategory";

const findAllImagingCategories = async () => {
  return await ImagingDiagnosticCategory.find().lean();
};

const createImagingCategory = async (data: any) => {
  const category = new ImagingDiagnosticCategory(data);
  return category.save();
};

const updateImagingCategory = async (id: string, data: any) => {
  return ImagingDiagnosticCategory.findByIdAndUpdate(id, data, { new: true });
};

const cancelImagingCategory = async (id: string) => {
  return ImagingDiagnosticCategory.findByIdAndDelete(id);
};

const searchCategories = async (keyword: string) => {
  return ImagingDiagnosticCategory.find({
    $or: [
      { name: { $regex: keyword, $options: "i" } },
      { modality: { $regex: keyword, $options: "i" } },
      { bodyPart: { $regex: keyword, $options: "i" } },
    ],
  }).lean();
};

export {
  findAllImagingCategories,
  createImagingCategory,
  updateImagingCategory,
  cancelImagingCategory,
  searchCategories,
};
