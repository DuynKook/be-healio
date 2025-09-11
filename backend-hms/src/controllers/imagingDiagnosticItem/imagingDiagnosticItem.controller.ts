import { Request, Response } from "express";
import { 
    findAllItems,
    createItem,
    updateItemResult
} from "services/imagingDiagnosticItem/imagingDiagnosticItem.services";

const getAllItems = async (req: Request, res: Response) => {
  try {
    const items = await findAllItems();
    res.status(200).json({ success: true, data: items });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const postCreateItem = async (req: Request, res: Response) => {
  try {
    const item = await createItem(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const putUpdateItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id;
    const item = await updateItemResult(id, req.body, userId);
    if (!item) return res.status(404).json({ success: false, message: "Không tồn tại" });
    res.json({ success: true, data: item });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export {
  getAllItems,
  postCreateItem,
  putUpdateItem,
};
