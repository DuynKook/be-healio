import PrescriptionItem from "models/PrescriptionItem";
import {
  getMedicationFromItem,
  decreaseMedicationStock,
} from "services/medication/medication.service";

const getPrescriptionItemById = async (itemId: string) => {
  return await PrescriptionItem.findById(itemId).populate("medication");
};

const processPrescriptionItem = async (itemId: string) => {
  const item = await getPrescriptionItemById(itemId);
  if (!item) return { success: false };

  const medication = await getMedicationFromItem(item);
  if (!medication) return { success: false };

  await decreaseMedicationStock(medication, item.quantity);

  return { success: true };
};

export { processPrescriptionItem, getPrescriptionItemById };
