import { Request, Response } from "express";
import { findListMedication, suggestReplacementMedication } from "services/medication/medication.service";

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

export { getReplacementSuggestions, getListMedication };
