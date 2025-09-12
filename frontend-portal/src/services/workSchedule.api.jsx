import axios from "utils/axios-customize";

// Hàm lấy token
const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const getWorkScheduleByDoctor = (id) => {
  const URL_BACKEND = `/api/work-schedules/doctor/${id}`;
  return axios.get(URL_BACKEND);
};

const getWorkScheduleByDates = (doctorId, date) => {
  return axios.get(`/api/work-schedules/doctor/${doctorId}/date/${date}`);
};

const getAvailableDates = (doctorId, consultationType) =>
  axios.get(`/api/work-schedules/available-dates`, {
    params: { doctorId, consultationType },
  });

const getAvailableTimeSlots = (doctorId, date, consultationType) =>
  axios.get(`/api/work-schedules/available-time-slots`, {
    params: { doctorId, date, consultationType },
  });

export {
  getWorkScheduleByDoctor,
  getWorkScheduleByDates,
  getAvailableDates,
  getAvailableTimeSlots,
};
