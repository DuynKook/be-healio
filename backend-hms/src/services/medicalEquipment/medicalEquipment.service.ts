import getConnection from "config/connect.mongo";
import MedicalEquipment from "models/MedicalEquipment";

const findAllEquipments = async () => {
  try {
    return await MedicalEquipment.find().lean();
  } catch (error) {
    throw error;
  }
};

const createEquipment = async (data) => {
  try {
    const newDevice = new MedicalEquipment(data);
    return await newDevice.save();
  } catch (error) {
    throw error;
  }
};

const updateEquipment = async (id, data) => {
  try {
    return await MedicalEquipment.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    throw error;
  }
};

const deactivateEquipment  = async (id) => {
  try {
    return await MedicalEquipment.findByIdAndUpdate(
      id,
      { status: "broken" },
      { new: true }
    );
  } catch (error) {
    throw error;
  }
};

export {
    findAllEquipments,
    createEquipment,
    updateEquipment,
    deactivateEquipment
};
