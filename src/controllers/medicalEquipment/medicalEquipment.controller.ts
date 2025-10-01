import { NextFunction, Request, Response } from "express";
import dayjs from "dayjs";

import "dotenv/config";
import {
  findAllEquipments,
  createEquipment,
  updateEquipment,
  deactivateEquipment,
} from "services/medicalEquipment/medicalEquipment.service";

const getAllEquipments = async (req: Request, res: Response) => {
  try {
    const data = await findAllEquipments();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const postCreateEquipment = async (req: Request, res: Response) => {
  try {
    const device = await createEquipment(req.body);
    res.status(200).json({
      success: true,
      message: "Thêm trang thiết bị thành công",
      data: device,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi thêm trang thiết bị",
      error: error.message,
    });
  }
};

const putUpdateEquipment = async (req, res) => {
  try {
    const device = await updateEquipment(req.params.id, req.body);
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deactivateEquipmentController = async (req, res) => {
  try {
    const device = await deactivateEquipment(req.params.id);
    res.json({ success: true, data: device });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export {
  getAllEquipments,
  postCreateEquipment,
  putUpdateEquipment,
  deactivateEquipmentController,
};
