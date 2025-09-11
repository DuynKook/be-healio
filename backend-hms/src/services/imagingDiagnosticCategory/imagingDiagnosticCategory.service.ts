import getConnection from "config/connect.mongo";
import ImagingDiagnosticCategory from "models/ImagingDiagnosticCategory";

const findAllCategories = async () => {
  return await ImagingDiagnosticCategory.find().lean();
};

const createCategory = async (data: any) => {
  const category = new ImagingDiagnosticCategory(data);
  return category.save();
};

const updateCategory = async (id: string, data: any) => {
  return ImagingDiagnosticCategory.findByIdAndUpdate(id, data, { new: true });
};

const cancelCategory = async (id: string) => {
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
  findAllCategories,
  createCategory,
  updateCategory,
  cancelCategory,
  searchCategories
};
