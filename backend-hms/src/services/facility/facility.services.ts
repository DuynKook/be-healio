import getConnection from "config/connect.mongo";
import Facility from "models/Facility";

const findAllFacilities = async () => {
  try {
    return await Facility.find().lean();
  } catch (error) {
    throw error;
  }
};

const createFacility = async (data) => {
  try {
    const newCSVC = new Facility(data);
    return await newCSVC.save();
  } catch (error) {
    throw error;
  }
};

const updateFacility = async (id, data) => {
  try {
    return await Facility.findByIdAndUpdate(id, data, { new: true });
  } catch (error) {
    throw error;
  }
};

const cancelFacility = async (id) => {
  try {
    return await Facility.findByIdAndUpdate(
      id,
      { trangThai: "out_of_service" },
      { new: true }
    );
  } catch (error) {
    throw error;
  }
};


export {
  findAllFacilities,
  createFacility,
  updateFacility,
  cancelFacility
};
