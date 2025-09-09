import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Danh sách đơn thuốc chờ phát
const getpendingPrescriptions = () => {
  return axios.get(
    `/api/nhanviennhathuoc/prescriptions/pending`,
    getAuthHeader()
  );
};

const getListPrescription = () => {
  return axios.get(`/api/nhanviennhathuoc/prescriptions`, getAuthHeader());
};

// Lấy chi tiết đơn thuốc theo ID
const getPrescriptionDetail = (id) => {
  return axios.get(
    `/api/nhanviennhathuoc/prescriptions/${id}`,
    getAuthHeader()
  );
};

// Xác nhận phát thuốc
const confirmDispensePrescription = (payload) => {
  // payload: { prescriptionId, dispensedItems: [{ itemId, quantity }] }
  return axios.post(
    `/api/nhanviennhathuoc/prescriptions/dispense`,
    payload,
    getAuthHeader()
  );
};

// Lấy gợi ý thuốc thay thế
const getReplacementSuggestions = (ingredient) => {
  return axios.get(
    `/api/nhanviennhathuoc/prescriptions/suggest?ingredient=${ingredient}`,
    getAuthHeader()
  );
};

export {
  getpendingPrescriptions,
  getPrescriptionDetail,
  confirmDispensePrescription,
  getReplacementSuggestions,
  getListPrescription,
};
