import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};


// Phân công lịch làm việc tháng
const phanCongLichLamViec = (payload) => {
  return axios.post(
    `/api/work-schedules/assign-monthly`,
    payload,
    getAuthHeader()
  );
};

// Copy lịch tháng
const copyLichThangSau = ({
  sourceYear,
  sourceMonth,
  targetYear,
  targetMonth,
}) => {
  return axios.post(
    `/api/work-schedules/copy-monthly`,
    { sourceYear, sourceMonth, targetYear, targetMonth },
    getAuthHeader()
  );
};

// Lấy lịch làm việc tuần
const fetchLichLamViecTuan = async (weekOffset) => {
  const res = await axios.get(`/api/work-schedules/weekly`, {
    params: { weekOffset },
    ...getAuthHeader(),
  });
  return res.data;
};

// Tạo hoặc cập nhật lịch làm việc
const createWorkSchedule = (data) => {
  return axios.post(
    `/api/work-schedules/create-or-update`,
    data,
    getAuthHeader()
  );
};

// =================== PUBLIC ===================

// Lấy lịch làm việc của bác sĩ
const fetchWorkScheduleByDoctor = (doctorId) => {
  return axios.get(`/api/work-schedules/doctor/${doctorId}`);
};

// Lấy lịch làm việc của bác sĩ theo ngày
const fetchWorkScheduleByDoctorAndDate = (doctorId, date) => {
  return axios.get(`/api/work-schedules/doctor/${doctorId}/date/${date}`);
};

// (Giữ lại alias cũ nếu FE có dùng)
const getWorkScheduleByDoctor = (id) => {
  return axios.get(`/api/work-schedules/doctor/${id}`);
};

// Lấy ngày còn trống của bác sĩ (theo loại khám)
const fetchAvailableDates = (doctorId, consultationType) => {
  return axios.get(`/api/work-schedules/available-dates`, {
    params: { doctorId, consultationType },
  });
};

// Lấy các khung giờ còn trống
const fetchAvailableTimeSlots = (doctorId, date, consultationType) => {
  return axios.get(`/api/work-schedules/available-time-slots`, {
    params: { doctorId, date, consultationType },
  });
};

const updateWorkSchedule = (scheduleId, data) => {
  return axios.put(
    `/api/work-schedules/${scheduleId}`,
    data,
    getAuthHeader()
  );
}

const fetchMonthlyWorkSchedules = (year, month) => {
  return axios.get(`/api/work-schedules/monthly`, {
    params: { year, month },
    ...getAuthHeader(),
  });
};

export {
  phanCongLichLamViec,
  fetchLichLamViecTuan,
  copyLichThangSau,
  fetchWorkScheduleByDoctor,
  fetchWorkScheduleByDoctorAndDate,
  createWorkSchedule,
  getWorkScheduleByDoctor,
  fetchAvailableDates,
  fetchAvailableTimeSlots,
  updateWorkSchedule,
  fetchMonthlyWorkSchedules,
};
