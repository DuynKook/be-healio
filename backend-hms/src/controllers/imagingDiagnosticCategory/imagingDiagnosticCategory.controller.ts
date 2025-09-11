import { Request, Response } from "express";
import { 
    findAllCategories,
    createCategory,
    updateCategory,
    cancelCategory,
    searchCategories
} from "services/imagingDiagnosticCategory/imagingDiagnosticCategory.services";

const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await findAllCategories();
    res.status(200).json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message || "Internal Server Error" });
  }
};

const postCreateCategory = async (req: Request, res: Response) => {
  try {
    const category = await createCategory(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await updateCategory(id, req.body);
    if (!category) return res.status(404).json({ success: false, message: "Danh mục không tồn tại" });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteCategory = async (req: Request, res: Response) => {
  try {
    const category = await cancelCategory(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: "Không tìm thấy danh mục" });
    res.json({ success: true, message: "Xóa thành công", data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Tìm kiếm
const search = async (req: Request, res: Response) => {
  try {
    const keyword = req.query.q as string;
    if (!keyword) return res.status(400).json({ success: false, message: "Thiếu từ khóa tìm kiếm" });

    const results = await searchCategories(keyword);
    res.json({ success: true, data: results });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  getAllCategories,
  postCreateCategory,
  putUpdateCategory,
  deleteCategory,
  search,
};
