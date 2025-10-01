import mongoose from "mongoose";
const shiftSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    timeSlots: [{ type: mongoose.Schema.Types.ObjectId, ref: "TimeSlot" }], //danh sách khung giờ trong ca
  },
  { collection: "shifts", timestamps: true }
);
const Shift = mongoose.model("Shift", shiftSchema);
export default Shift;
