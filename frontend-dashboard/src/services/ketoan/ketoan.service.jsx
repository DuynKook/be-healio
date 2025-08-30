import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const fetchPhieuKhamBenh = () => {
  return axios.get(
    `/api/ketoan/get-danh-sach-phieu-kham-benh`,
    getAuthHeader()
  );
};

const fetchPhieuXetNghiem = () => {
  return axios.get(
    `/api/ketoan/get-danh-sach-phieu-xet-nghiem`,
    getAuthHeader()
  );
};

const fetchPhieuChanDoan = () => {
  return axios.get(
    `/api/ketoan/get-danh-sach-phieu-chan-doan-hinh-anh`,
    getAuthHeader()
  );
};

const xacNhanThanhToan = (body) => {
  return axios.post(`/api/ketoan/cap-nhat-thanh-toan`, body, getAuthHeader());
};

export {
  fetchPhieuKhamBenh,
  fetchPhieuXetNghiem,
  fetchPhieuChanDoan,
  xacNhanThanhToan,
};
