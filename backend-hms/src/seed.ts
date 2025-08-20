// shift.seed.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import Shift from "models/Shift";
dotenv.config();

const shifts = [
  {
    _id: new mongoose.Types.ObjectId("68a06be72899c9eabcd3af01"),
    name: "Ca sáng",
    timeSlots: [
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac05"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac06"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac07"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac08"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac09"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac0a"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac0b"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac0c"),
    ],
    createdAt: new Date("2025-07-17T03:20:00.000Z"),
    updatedAt: new Date("2025-07-17T03:20:00.000Z"),
  },
  {
    _id: new mongoose.Types.ObjectId("68a06be72899c9eabcd3af02"),
    name: "Ca chiều",
    timeSlots: [
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac0d"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac0e"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac0f"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac10"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac11"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac12"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac13"),
      new mongoose.Types.ObjectId("68786ae72899c9eabcd3ac14"),
    ],
    createdAt: new Date("2025-07-17T03:20:00.000Z"),
    updatedAt: new Date("2025-07-17T03:20:00.000Z"),
  },
  {
    _id: new mongoose.Types.ObjectId("68a06be72899c9eabcd3af03"),
    name: "Ca tối",
    timeSlots: [],
    createdAt: new Date("2025-07-17T03:20:00.000Z"),
    updatedAt: new Date("2025-07-17T03:20:00.000Z"),
  },
];

export const seedShifts = async () => {
  try {
    await Shift.deleteMany({});
    await Shift.insertMany(shifts);
    console.log(" Seeded shifts successfully!");
  } catch (error) {
    console.error(" Error seeding shifts:", error);
  }
};
