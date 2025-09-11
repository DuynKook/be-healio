import { Request, Response } from "express";
import { 
    findAllLaboratoryTestItems,
    findLaboratoryTestItemById,
    createLaboratoryTestItem,
    updateLaboratoryTestItemResult
} from "services/laboratoryTestItem/laboratoryTestItem.services";

const getAllItems = async (req: Request, res: Response) => {
  try {
    const data = await findAllLaboratoryTestItems();
    res.json({ success: true, data });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getItemById = async (req: Request, res: Response) => {
  try {
    const item = await findLaboratoryTestItemById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Không tìm thấy" });
    res.json({ success: true, data: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const postCreateItem = async (req: Request, res: Response) => {
  try {
    const item = await createLaboratoryTestItem(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

const putUpdateItemResult = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;
    const item = await updateLaboratoryTestItemResult(id, req.body, userId);
    res.json({ success: true, data: item });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export {
  getAllItems,
  getItemById,
  postCreateItem,
  putUpdateItemResult,
};
