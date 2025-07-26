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
const createVaiTro = async (tenVaiTro) => {
  return axios.post("/api/vaitro.php?action=themVaiTro", { tenVaiTro });
};

const updateVaiTro = async (maVaiTro, tenVaiTro) => {
  return axios.post("/api/vaitro.php?action=suaVaiTro", {
    maVaiTro,
    tenVaiTro,
  });
};

const deleteVaiTro = async (maVaiTro) => {
  return axios.delete(`/api/vaitro.php?action=xoaVaiTro&maVaiTro=${maVaiTro}`);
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

// const deleteChuyenKhoa = (_id) => {
//   return axios.delete(`/api/doctor/delete-chuyen-khoa/${_id}`);
// };
const updateDepartment = (_id, data) => {
  return axios.put(`/api/admin/update-department/${_id}`, data, getAuthHeader());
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

//fetch user
const fetchAllUser = async () => {
  return axios.get(`/api/admin/get-all-user`, getAuthHeader());
};

const createUserByAdmin = async (userData) => {
  try {
    const response = await axios.post("/api/admin/create-user", userData, getAuthHeader());
    return response.data;
  } catch (error) {
    // ✅ Ném lỗi ra để handleSubmit phía trên xử lý
    throw error;
  }
};

const updateUserByAdmin = ({
  id,
  fullName,
  gender,
  dateOfBirth,
  phone,
  email,
  address,
  avatar,
  price,
  positionId,
  departmentId,
  roleId,
}) => {
  return axios.put("/api/admin/update-user", {
    id,
    fullName,
    gender,
    dateOfBirth,
    phone,
    email,
    address,
    avatar,
    price,
    positionId,
    departmentId,
    roleId,
  });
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

const searchUserByName = async (name) => {
  return axios.get(`/api/admin/search-user?name=${encodeURIComponent(name)}`, getAuthHeader());
};


export {
  getAuthHeader,
  searchUserByName,
  createVaiTro,
  updateVaiTro,
  deleteVaiTro,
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
  createPosition,
  updatePosition,
  updateDepartment,
  fetchAllUser,
  createUserByAdmin,
  updateUserByAdmin,
  fetchAllRole,
};
