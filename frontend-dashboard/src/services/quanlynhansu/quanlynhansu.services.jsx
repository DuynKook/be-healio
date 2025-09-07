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

const fetchAllRole = async () => {
  return axios.get(`/api/quanlynhansu/get-all-roles`, getAuthHeader());
};

const createRoles = (data) => {
  return axios.post("/api/quanlynhansu/create-role", data, getAuthHeader());
};

const updateRoles = (_id, data) => {
  return axios.put(`/api/quanlynhansu/update-role/${_id}`, data, getAuthHeader());
};

const deleteRoles = (id) => {
  return axios.delete(`/api/quanlynhansu/delete-role/${id}`, getAuthHeader());
};

const fetchAllBenhNhan = async () => {
  const URL_BACKEND = `/api/benhnhan.php?action=getAllBenhNhan`;
  return axios.get(URL_BACKEND);
};


const callUploadImg = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return axios.post("/api/upload-file/single", formData, 
    {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${localStorage.getItem("access_token")}`, 
    },
  });
};

const createDepartment = (data) => {
  return axios.post("/api/quanlynhansu/create-department", data, getAuthHeader());
};

const updateDepartment = (_id, data) => {
  return axios.put(`/api/quanlynhansu/update-department/${_id}`, data, getAuthHeader());
};

const deleteDepartment = (id) => {
  return axios.delete(`/api/quanlynhansu/delete-department/${id}`, getAuthHeader());
};

const fetchAllDepartment = async () => {
  return axios.get(`/api/quanlynhansu/get-all-departments`, getAuthHeader());
};

const fetchAllPosition = async () => {
  return axios.get(`/api/quanlynhansu/get-all-positions`, getAuthHeader());
}

const createPosition = (data) => {
  return axios.post("/api/quanlynhansu/create-position", data, getAuthHeader());
};

const updatePosition = (_id, data) => {
  return axios.put(`/api/quanlynhansu/update-position/${_id}`, data, getAuthHeader());
};

const deletePosition = (id) => {
  return axios.delete(`/api/quanlynhansu/delete-position/${id}`, getAuthHeader());
};
//fetch user
const fetchAllUser = async () => {
  return axios.get(`/api/quanlynhansu/get-all-user`, getAuthHeader());
};

const createNhanSu = async (userData) => {
  return axios.post("/api/quanlynhansu/create-user", userData, getAuthHeader());
};

const updateNhanSu = (id, data) => {
  return axios.put(`/api/quanlynhansu/update-user/${id}`, data, getAuthHeader());
};


const deleteNhanSu = async (id) => {
  return await axios.delete(`/api/quanlynhansu/update-trang-thai-nhan-su/${id}`, getAuthHeader());
};

const searchUser = async (keyword) => {
  return axios.get(
    `/api/quanlynhansu/search-user?keyword=${encodeURIComponent(keyword)}`,
    getAuthHeader()
  );
};

const fetchAllPatientProfiles  = () => {
  return axios.get(
    `/api/quanlynhansu/get-all-benh-nhan`,
    getAuthHeader()
  );
};


const fetchAllLichHen = () => {
  return axios.get(
    `/api/quanlynhansu/get-all-lich-hen`,
    getAuthHeader()
  );
};

export {
  getAuthHeader,
  searchUser,
  createRoles,
  updateRoles, 
  deleteRoles,
  fetchAllBenhNhan,
  callUploadImg,
  fetchAllDepartment,
  fetchAllPosition,
  createDepartment,
  deleteDepartment,
  createPosition,
  updatePosition,
  deletePosition,
  updateDepartment,
  fetchAllUser,
  createNhanSu,
  updateNhanSu,
  fetchAllRole,
  fetchAllPatientProfiles,
  deleteNhanSu,
  fetchAllLichHen,
};
