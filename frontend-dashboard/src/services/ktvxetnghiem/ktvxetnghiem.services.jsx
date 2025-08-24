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

// Lấy tất cả phiếu xét nghiệm
const fetchAllPhieuXetNghiem = async () => {
  return axios.get(`/api/ktvxetnghiem/get-all-phieu-xet-nghiem`, getAuthHeader());
};

// Cập nhật trạng thái phiếu xét nghiệm
const updatePhieuXetNghiemStatus = async (id, trangThai) => {
  return axios.put(
    `/api/ktvxetnghiem/cap-nhat-trang-thai-phieu-xet-nghiem/${id}/trang-thai`,
    { trangThai },
    getAuthHeader()
  );
};

// Cập nhật kết quả xét nghiệm (kèm phòng + thiết bị)
const capNhatKetQuaXetNghiem = async (id, danhSachXetNghiem) => {
  return axios.put(`/api/ktvxetnghiem/cap-nhat-ket-qua-xet-nghiem/${id}/ket-qua`,
    {
      danhSachXetNghiem,
      // coSoVatChatId,
      // trangThietBiId
    },
    getAuthHeader()
  );
};

// Lấy tất cả Cơ sở vật chất
const fetchCoSoVatChat = async () => {
  return axios.get(`/api/ktvxetnghiem/lay-tat-ca-co-so-vat-chat`, getAuthHeader());
};

// Lấy tất cả Trang thiết bị
const fetchTrangThietBi = async () => {
  return axios.get(`/api/ktvxetnghiem/lay-tat-ca-trang-thiet-bi`, getAuthHeader());
};

const fetchAllLichHen  = () => {
  return axios.get(
    `/api/ktvxetnghiem/get-all-lich-hen`,
    getAuthHeader()
  );
};

const fetchAllUser = async () => {
  return axios.get(`/api/ktvxetnghiem/get-all-user`, getAuthHeader());
};

export{
    fetchAllPhieuXetNghiem,
    updatePhieuXetNghiemStatus,
    capNhatKetQuaXetNghiem,
    fetchCoSoVatChat,
    fetchTrangThietBi,
    fetchAllUser,
    fetchAllLichHen,
};