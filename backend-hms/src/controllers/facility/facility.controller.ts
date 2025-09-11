import { NextFunction, Request, Response } from "express";
import dayjs from "dayjs";

import "dotenv/config";
import { 
    findAllFacilities,
    createFacility,
    updateFacility,
    cancelFacility
} from "services/facility/facility.services";

const getAllFacilities = async (req: Request, res: Response) => {
  try {
    const data = await findAllFacilities();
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

const postCreateFacility = async (req: Request, res: Response) => {
  try {
    const newCSVC = await createFacility(req.body);
    res.status(201).json({
      success: true,
      message: "Tạo cơ sở vật chất thành công",
      data: newCSVC,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo cơ sở vật chất",
      error: error.message,
    });
  }
};


const putUpdateFacility = async (req, res) => {
  try {
    const csvc = await updateFacility(req.params.id, req.body);
    res.json({ success: true, data: csvc });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteFacility = async (req, res) => {
  try {
    const csvc = await cancelFacility(req.params.id);
    res.json({ success: true, data: csvc });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};


export {
  getAllFacilities,
  postCreateFacility,
  putUpdateFacility,
  deleteFacility
};
