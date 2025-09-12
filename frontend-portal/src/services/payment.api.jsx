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


const createVnpayPaymentUrl = (maLichKham, amount, tenNguoiDung) => {
  return axios.post("/api/payment/create-url", {
    maLichKham,
    amount,
    tenNguoiDung,
  });
};

const handleCreatePayment = (data) => {
  return axios.post("/api/payment/create-payment", data, getAuthHeader());
};
// const getPaymentNotification = (data) => {
//   return axios.post(`/api/payment.php?action=notify`, data);
// };

const handleCheckPaymentExist = (maLichKham) => {
  return axios.get(
    `/api/payment/check-payment-exist/${maLichKham}`,
    getAuthHeader()
  );
};

const createMomoPaymentUrl = async (maLichKham, amount, tenNguoiDung) => {
  return axios.post("/api/payment/create-url-momo", {
    maLichKham,
    amount,
    tenNguoiDung,
  });
};

export {
  createVnpayPaymentUrl,
  handleCreatePayment,
  handleCheckPaymentExist,
  createMomoPaymentUrl,
};
