import { Request, Response } from "express";
import {
  cancelImagingCategory,
  createImagingCategory,
  findAllImagingCategories,
  searchCategories,
  updateImagingCategory,
} from "services/imagingDiagnosticCategory/imagingDiagnosticCategory.service";

const getAllImagingCategories = async (req: Request, res: Response) => {
  try {
    const categories = await findAllImagingCategories();
    res.status(200).json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

const postCreateImagingCategory = async (req: Request, res: Response) => {
  try {
    const category = await createImagingCategory(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateImagingCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await updateImagingCategory(id, req.body);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Danh mục không tồn tại" });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteImagingCategory = async (req: Request, res: Response) => {
  try {
    const category = await cancelImagingCategory(req.params.id);
    if (!category)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy danh mục" });
    res.json({ success: true, message: "Xóa thành công", data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Tìm kiếm
const searchImagingCategories = async (req: Request, res: Response) => {
  try {
    const keyword = req.query.q as string;
    if (!keyword)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu từ khóa tìm kiếm" });

    const results = await searchCategories(keyword);
    res.json({ success: true, data: results });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  getAllImagingCategories,
  postCreateImagingCategory,
  putUpdateImagingCategory,
  deleteImagingCategory,
  searchImagingCategories,
};
