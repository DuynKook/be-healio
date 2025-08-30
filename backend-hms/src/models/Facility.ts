// models/Facility.js
import mongoose from "mongoose";

const FacilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["CLINIC_ROOM", "LABORATORY", "OPERATING_ROOM", "HOSPITAL_BED", "OTHER"],
      required: true,
    },
    location: { type: String },
    description: { type: String },
    status: {
      type: String,
      enum: ["IN_USE", "MAINTENANCE", "OUT_OF_SERVICE", "DAMAGED"],
      default: "IN_USE",
    },
  },
  { timestamps: true }
);

const Facility = mongoose.model("Facility", FacilitySchema);
export default Facility;
