import axios from "utils/axios-customize";

const getAuthHeader = () => {
  const token = localStorage.getItem("access_token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};
const getListBacSiByKhoa = (khoaId) => {
  return axios.get(
    `/api/truongkhoa/get-list-bac-si-by-khoa/${khoaId}`,
    getAuthHeader()
  );
};

const getDanhSachBenhNhanByKhoa = (departmentId) => {
  return axios.get(
    `/api/truongkhoa/get-benh-nhan-by-chuyen-khoa/${departmentId}`,
    getAuthHeader()
  );
};

const themTrangThietBi = (payload) => {
  return axios.post(
    `/api/truongkhoa/them-trang-thiet-bi`,
    payload,
    getAuthHeader()
  );
};

const fetchDanhSachThietBi = () => {
  return axios.get(`/api/truongkhoa/get-trang-thiet-bi`, getAuthHeader());
};

const themCoSoVatChat = (payload) => {
  return axios.post(
    `/api/truongkhoa/them-co-so-vat-chat`,
    payload,
    getAuthHeader()
  );
};

const fetchDanhSachCoSoVatChat = () => {
  return axios.get(`/api/truongkhoa/get-co-so-vat-chat`, getAuthHeader());
};

const updateThongTinCoSoVatChat = (id, payload) => {
  return axios.put(
    `/api/truongkhoa/cap-nhat-co-so-vat-chat/${id}`,
    payload,
    getAuthHeader()
  );
};

const updateThongTinTrangThietBi = (id, payload) => {
  return axios.put(
    `/api/truongkhoa/cap-nhat-trang-thiet-bi/${id}`,
    payload,
    getAuthHeader()
  );
};

const cancelCoSoVatChat = (id) => {
  return axios.delete(
    `/api/truongkhoa/huy-co-so-vat-chat/${id}`,
    getAuthHeader()
  );
};

const cancelTrangThietBi = (id) => {
  return axios.delete(
    `/api/truongkhoa/huy-trang-thiet-bi/${id}`,
    getAuthHeader()
  );
};

const fetchAllDepartments = () => {
  return axios.get(`/api/truongkhoa/get-all-departments`, getAuthHeader());
};

const fetchAllPositons = () => {
  return axios.get(`/api/truongkhoa/get-all-positions`, getAuthHeader());
};

const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return axios.post("/api/upload-file/single", formData, getAuthHeader());
};

const getDanhSachCaLamViec = () => {
  return axios.get(`/api/truongkhoa/get-ca-lam-viec`, getAuthHeader());
};

const phanCongLichLamViec = (payload) => {
  return axios.post(
    `/api/truongkhoa/phan-cong-lich-lam-viec`,
    payload,
    getAuthHeader()
  );
};

const fetchLichLamViecTuan = async (weekOffset) => {
  const res = await axios.get("/api/truongkhoa/lichlamviec-tuan", {
    params: { weekOffset },
    ...getAuthHeader(),
  });

  return res.data;
};

// api/truongkhoa.ts
const copyLichThangSau = async ({ sourceYear, sourceMonth, targetYear, targetMonth }) => {
  return axios.post(
    `/api/truongkhoa/copy-lich-thang`,
    { sourceYear, sourceMonth, targetYear, targetMonth },
    getAuthHeader()
  );
};


export {
  getListBacSiByKhoa,
  getDanhSachBenhNhanByKhoa,
  themTrangThietBi,
  fetchDanhSachThietBi,
  themCoSoVatChat,
  fetchDanhSachCoSoVatChat,
  updateThongTinCoSoVatChat,
  updateThongTinTrangThietBi,
  cancelCoSoVatChat,
  cancelTrangThietBi,
  fetchAllDepartments,
  fetchAllPositons,
  uploadFile,
  getDanhSachCaLamViec,
  phanCongLichLamViec,
  fetchLichLamViecTuan,
  copyLichThangSau,
};
