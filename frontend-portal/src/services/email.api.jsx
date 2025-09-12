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

const sendAppointmentConfirmationEmail = async (payload) => {
  return axios.post("/api/email/confirm-appointment", payload);
};

export { sendAppointmentConfirmationEmail };
