import { Request, Response } from "express";
import {
  findpendingPrescriptions,
  findPrescriptionById,
  dispensePrescription,
  suggestReplacementMedication,
  findPrescription,
} from "src/services/nhanviennhathuoc/nvnhathuoc.services";

/** Lấy danh sách đơn thuốc chờ phát */
const getpendingPrescriptions = async (req: Request, res: Response) => {
  try {
    const prescriptions = await findpendingPrescriptions();
    res.status(200).json({ data: prescriptions });
  } catch (error) {
    console.error("Error getpendingPrescriptions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//Lấy danh sách đơn thuốc
const getListPrescription = async (req: Request, res: Response) => {
  try {
    const prescriptions = await findPrescription();
    res.status(200).json({ success: true, data: prescriptions });
  } catch (error) {
    console.error("Error getListPrescription:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/** Lấy chi tiết đơn thuốc */
const getPrescriptionDetail = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const prescription = await findPrescriptionById(id);
    res.status(200).json({ data: prescription });
  } catch (error) {
    console.error("Error getPrescriptionDetail:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/** Phát thuốc */
const confirmDispensePrescription = async (req: Request, res: Response) => {
  const { prescriptionId, pharmacistId, dispensedItems } = req.body;

  try {
    const prescription = await dispensePrescription(
      prescriptionId,
      pharmacistId,
      dispensedItems
    );
    res
      .status(200)
      .json({ data: prescription, message: "Phát thuốc thành công" });
  } catch (error) {
    console.error("Error confirmDispensePrescription:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/** Gợi ý thuốc thay thế */
const getReplacementSuggestions = async (req: Request, res: Response) => {
  const { ingredient } = req.query;
  try {
    const alternatives = await suggestReplacementMedication(String(ingredient));
    res.status(200).json({ data: alternatives });
  } catch (error) {
    console.error("Error getReplacementSuggestions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export {
  getpendingPrescriptions,
  getPrescriptionDetail,
  confirmDispensePrescription,
  getReplacementSuggestions,
  getListPrescription,
};
