import { Request, Response } from "express";
import {
  dispensePrescriptionById,
  findAllPrescriptions,
  findPendingPrescriptions,
  findPrescriptionById,
} from "services/prescription/prescription.service";

/** Lấy danh sách đơn thuốc chờ phát */
const getPendingPrescriptions = async (req: Request, res: Response) => {
  try {
    const prescriptions = await findPendingPrescriptions();
    res.status(200).json({ data: prescriptions });
  } catch (error) {
    console.error("Error getpendingPrescriptions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//Lấy danh sách đơn thuốc
const getPrescriptions = async (req: Request, res: Response) => {
  try {
    const prescriptions = await findAllPrescriptions();
    res.status(200).json({ success: true, data: prescriptions });
  } catch (error) {
    console.error("Error getListPrescription:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/** Lấy chi tiết đơn thuốc */
const getPrescriptionById = async (req: Request, res: Response) => {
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
const updateDispensePrescription = async (req: Request, res: Response) => {
  const { prescriptionId, pharmacistId, dispensedItems } = req.body;

  try {
    const prescription = await dispensePrescriptionById(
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

export {
  getPendingPrescriptions,
  getPrescriptionById,
  updateDispensePrescription,
  getPrescriptions,
};
