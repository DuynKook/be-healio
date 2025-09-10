import getConnection from "config/connect.mongo";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
import "dotenv/config"; 
import TimeSlot from "models/TimeSlot";

const findAllTimeSlots = async () => {
  return await TimeSlot.find().lean();
};

export {
  findAllTimeSlots,
}