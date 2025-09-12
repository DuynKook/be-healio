import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Lấy tất cả đơn thuốc
const getListPrescription = () => {
  return axios.get(`/api/prescriptions`, getAuthHeader());
};

// Danh sách đơn thuốc chờ phát
const getPendingPrescriptions = () => {
  return axios.get(`/api/prescriptions/pending`, getAuthHeader());
};

// Lấy chi tiết đơn thuốc theo ID
const getPrescriptionDetail = (id) => {
  return axios.get(`/api/prescriptions/${id}`, getAuthHeader());
};

// Xác nhận phát thuốc
const confirmDispensePrescription = (payload) => {
  // payload: { prescriptionId, dispensedItems: [{ itemId, quantity }] }
  return axios.put(`/api/prescriptions/dispense`, payload, getAuthHeader());
};

export {
  getListPrescription,
  getPendingPrescriptions,
  getPrescriptionDetail,
  confirmDispensePrescription,
};
