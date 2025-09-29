import { Request, Response } from "express";
import {
  createMedication,
  deleteMedication,
  findListMedication,
  suggestReplacementMedication,
  updateMedication,
} from "services/medication/medication.service";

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

const getListMedication = async (req: Request, res: Response) => {
  try {
    const medications = await findListMedication();
    res.status(200).json({ data: medications });
    return;
  } catch (error) {
    console.error("Error fetching medications:", error);
    res.status(500).json({ message: "Internal server error" });
    return;
  }
};

const postCreateMedication = async (req: Request, res: Response) => {
  try {
    const medication = await createMedication(req.body);
    res.status(201).json({ data: medication });
  } catch (error) {
    console.error("Error creating medication:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const putUpdateMedication = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const updatedMedication = await updateMedication(id, req.body);
    if (!updatedMedication) {
      return res.status(404).json({ message: "Medication not found" });
    }
    res.status(200).json({ data: updatedMedication });
  } catch (error) {
    console.error("Error updating medication:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteMedicationController = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const deletedMedication = await deleteMedication(id);
    if (!deletedMedication) {
      return res.status(404).json({ message: "Medication not found" });
    }
    res.status(200).json({ data: deletedMedication });
  } catch (error) {
    console.error("Error deleting medication:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export {
  getReplacementSuggestions,
  getListMedication,
  postCreateMedication,
  putUpdateMedication,
  deleteMedicationController,
};
