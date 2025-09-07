// models/MedicalEquipment.js
import mongoose from "mongoose";

const MedicalEquipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    equipmentCode: { type: String, unique: true },
    type: { type: String },
    description: { type: String },
    status: {
      type: String,
      enum: ["AVAILABLE", "IN_USE", "MAINTENANCE", "BROKEN"],
      default: "AVAILABLE",
    },
    facility: { type: mongoose.Schema.Types.ObjectId, ref: "Facility" },
    purchaseDate: { type: Date },
    warrantyExpiry: { type: Date },
    lastMaintenance: { type: Date },
  },
  { timestamps: true, collection: "medical_equipments" }
);

const MedicalEquipment = mongoose.model("MedicalEquipment", MedicalEquipmentSchema);
export default MedicalEquipment;
