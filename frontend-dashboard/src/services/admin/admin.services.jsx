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
  return axios.get(`/api/admin/get-all-roles`, getAuthHeader());
};

const createRoles = (data) => {
  return axios.post("/api/admin/create-role", data, getAuthHeader());
};

const updateRoles = (_id, data) => {
  return axios.put(`/api/admin/update-role/${_id}`, data, getAuthHeader());
};

const deleteRoles = (id) => {
  return axios.delete(`/api/admin/delete-role/${id}`, getAuthHeader());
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
  return axios.post("/api/admin/create-department", data, getAuthHeader());
};

const updateDepartment = (_id, data) => {
  return axios.put(`/api/admin/update-department/${_id}`, data, getAuthHeader());
};

const deleteDepartment = (id) => {
  return axios.delete(`/api/admin/delete-department/${id}`, getAuthHeader());
};

const fetchAllDepartment = async () => {
  return axios.get(`/api/admin/get-all-departments`, getAuthHeader());
};

const fetchAllPosition = async () => {
  return axios.get(`/api/admin/get-all-positions`, getAuthHeader());
}

const createPosition = (data) => {
  return axios.post("/api/admin/create-position", data, getAuthHeader());
};

const updatePosition = (_id, data) => {
  return axios.put(`/api/admin/update-position/${_id}`, data, getAuthHeader());
};

const deletePosition = (id) => {
  return axios.delete(`/api/admin/delete-position/${id}`, getAuthHeader());
};
//fetch user
const fetchAllUser = async () => {
  return axios.get(`/api/admin/get-all-user`, getAuthHeader());
};

const createBaiViet = (data) => {
  return axios.post("/api/admin/create-article", data, getAuthHeader());
};

const updateBaiViet = (_id, data) => {
  return axios.put(`/api/admin/update-article/${_id}`, data, getAuthHeader());
};

const fetchAllBaiViet = async () => {
  return axios.get(`/api/admin/get-all-articles`, getAuthHeader());
};

const updateArticlePublishStatus = (id, isPublished) => {
  return axios.put(`/api/admin/update-trang-thai-xuat-ban}/${id}/publish-status`, { isPublished }, getAuthHeader());
};
const createUserByAdmin = async (userData) => {
  return axios.post("/api/admin/create-user", userData, getAuthHeader());
};

const updateUserByAdmin = (id, data) => {
  return axios.put(`/api/admin/update-user/${id}`, data, getAuthHeader());
};


const deleteUser = async (id) => {
  return await axios.delete(`/api/admin/update-trang-thai-nhan-su/${id}`, getAuthHeader());
};

const fetchChuyenKhoaByID = (query) => {
  const URL_BACKEND = `/api/doctor/fetch-chuyen-khoa-by-id?id=${query}`;
  return axios.get(URL_BACKEND);
};

const fetchAllDoctor = async () => {
  const URL_BACKEND = `/api/bacsi.php?action=getAllDoctors`;
  return axios.get(URL_BACKEND);
};
const fetchAllDoctorByID = (maBacSi) => {
  const URL_BACKEND = `/api/bacsi.php?action=getBacSiByID&maBacSi=${maBacSi}`;
  return axios.get(URL_BACKEND);
};
const callCreateDoctor = (
  email,
  password,
  firstName,
  lastName,
  address,
  phoneNumber,
  chucVuId,
  gender,
  image,
  chuyenKhoaId,
  phongKhamId,
  mota,
  giaKhamVN,
  giaKhamNuocNgoai
) => {
  return axios.post("/api/doctor/create-doctor", {
    email,
    password,
    firstName,
    lastName,
    address,
    phoneNumber,
    chucVuId,
    gender,
    image,
    chuyenKhoaId,
    phongKhamId,
    mota,
    giaKhamVN,
    giaKhamNuocNgoai,
  });
};

const themBacSi = (
  hoTen,
  gioiTinh,
  ngaySinh,
  soDienThoai,
  email,
  diaChi,
  giaKham,
  hinhAnh,
  moTa,
  maKhoa,
  username,
  matKhau,
  maVaiTro
) => {
  const URL_BACKEND = "/api/bacsi.php?action=themBacSi";
  const data = {
    hoTen,
    gioiTinh,
    ngaySinh,
    soDienThoai,
    email,
    diaChi,
    giaKham,
    hinhAnh,
    moTa,
    maKhoa,
    username,
    matKhau,
    maVaiTro,
  };
  return axios.post(URL_BACKEND, data);
};
const updateDoctor = (
  maBacSi,
  hoTen,
  gioiTinh,
  soDienThoai,
  email,
  diaChi,
  giaKham,
  hinhAnh,
  moTa,
  maKhoa
) => {
  axios.post("/api/bacsi.php?action=update-thongtin-bacsi", {
    maBacSi,
    hoTen,
    gioiTinh,
    soDienThoai,
    email,
    diaChi,
    giaKham,
    hinhAnh,
    moTa,
    maKhoa,
  });
};

const deleteBacSi = async (maBacSi) => {
  return axios.delete(`/api/bacsi.php?action=xoaBacSi&maBacSi=${maBacSi}`);
};

const searchUser = async (keyword) => {
  return axios.get(
    `/api/admin/search-user?keyword=${encodeURIComponent(keyword)}`,
    getAuthHeader()
  );
};

const fetchAllPatientProfiles  = () => {
  return axios.get(
    `/api/admin/get-all-benh-nhan`,
    getAuthHeader()
  );
};

const fetchAllArticleTopics = () => {
  return axios.get(`/api/admin/get-all-chu-de-bai-viet`, getAuthHeader());
};

// Thêm chủ đề
const createArticleTopicService = (data) => {
  return axios.post(`/api/admin/them-chu-de-bai-viet`, data, getAuthHeader());
};

// Cập nhật chủ đề
const updateArticleTopicService = (id, data) => {
  return axios.put(`/api/admin/cap-nhat-chu-de-bai-viet/${id}`, data, getAuthHeader());
};

// Xóa chủ đề
const deleteArticleTopicService = (id) => {
  return axios.put(`/api/admin/cap-nhat-trang-thai-chu-de/${id}`, getAuthHeader());
};

const fetchAllLichHen = () => {
  return axios.get(
    `/api/admin/get-all-lich-hen`,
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
  fetchChuyenKhoaByID,
  fetchAllDoctor,
  fetchAllDoctorByID,
  callCreateDoctor,
  themBacSi,
  updateDoctor,
  deleteBacSi,
  fetchAllDepartment,
  fetchAllPosition,
  createDepartment,
  deleteDepartment,
  createPosition,
  updatePosition,
  deletePosition,
  updateDepartment,
  fetchAllUser,
  createUserByAdmin,
  updateUserByAdmin,
  fetchAllRole,
  fetchAllBaiViet,
  createBaiViet,
  updateBaiViet,
  updateArticlePublishStatus,
  fetchAllPatientProfiles,
  deleteUser,
  fetchAllArticleTopics,
  createArticleTopicService,
  updateArticleTopicService,
  deleteArticleTopicService,
  fetchAllLichHen,
};
