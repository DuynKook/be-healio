import getConnection from "config/connect.mongo";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);
import "dotenv/config"; 
import Shift from "models/Shift";

const findAllShifts = async () => {
  return await Shift.find().populate("timeSlots");
};


export {
  findAllShifts
};
