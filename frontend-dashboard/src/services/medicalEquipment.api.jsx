import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const themTrangThietBi = (payload) => {
  return axios.post(
    `/api/medicalEquipment/create-equipment`,
    payload,
    getAuthHeader()
  );
};

const fetchDanhSachThietBi = () => {
  return axios.get(`/api/medicalEquipment/get-all-equipments`, getAuthHeader());
};

// Lấy tất cả Trang thiết bị
const fetchTrangThietBi = async () => {
  return axios.get(
    `/api/medicalEquipment/get-all-equipments`,
    getAuthHeader()
  );
};

const updateThongTinTrangThietBi = (id, payload) => {
  return axios.put(
    `/api/medicalEquipment/update-equipment/${id}`,
    payload,
    getAuthHeader()
  );
};

const cancelTrangThietBi = (id) => {
  return axios.delete(
    `/api/medicalEquipment/delete-equipment/${id}`,
    getAuthHeader()
  );
};

export {
  themTrangThietBi,
  fetchDanhSachThietBi,
  updateThongTinTrangThietBi,
  cancelTrangThietBi,
};
