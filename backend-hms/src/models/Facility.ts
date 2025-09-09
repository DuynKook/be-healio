// models/Facility.js
import mongoose from "mongoose";

const FacilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "clinic_room",
        "laboratory",
        "operating_room",
        "hospital_bed",
        "other",
      ],
      required: true,
    },
    location: { type: String },
    description: { type: String },
    status: {
      type: String,
      enum: ["in_use", "maintenance", "out_of_service", "damaged"],
      default: "in_use",
    },
    specialty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalSpecialty",
    }, // thuộc khoa nào
  },
  { timestamps: true, collection: "facilities" }
);

const Facility = mongoose.model("Facility", FacilitySchema);
export default Facility;
