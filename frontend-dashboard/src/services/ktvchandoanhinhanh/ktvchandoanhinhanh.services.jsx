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

// Lấy tất cả phiếu chẩn đoán hình ảnh
const fetchAllPhieuChanDoan = async () => {
  return axios.get(`/api/ktvchandoanhinhanh/get-all-phieu-chan-doan`, getAuthHeader());
};

//Cập nhật trạng thái phiếu chẩn đoán
const updatePhieuChanDoanStatus = async (id, trangThai) => {
  return axios.put(
    `/api/ktvchandoanhinhanh/cap-nhat-trang-thai-phieu-chan-doan/${id}/trang-thai`,
    { trangThai },
    getAuthHeader()
  );
};

// // Cập nhật kết quả chẩn đoán (kèm phòng + thiết bị)
const capNhatKetQuaChanDoan = async (id, danhSachChanDoan) => {
  return axios.put(`/api/ktvchandoanhinhanh/cap-nhat-ket-qua-chan-doan/${id}/ket-qua`,
    {
      danhSachChanDoan,
      // coSoVatChatId,
      // trangThietBiId
    },
    getAuthHeader()
  );
};

// // Lấy tất cả Cơ sở vật chất
// const fetchCoSoVatChat = async () => {
//   return axios.get(`/api/ktvxetnghiem/lay-tat-ca-co-so-vat-chat`, getAuthHeader());
// };

// // Lấy tất cả Trang thiết bị
// const fetchTrangThietBi = async () => {
//   return axios.get(`/api/ktvxetnghiem/lay-tat-ca-trang-thiet-bi`, getAuthHeader());
// };

const fetchAllLichHen  = () => {
  return axios.get(
    `/api/ktvchandoanhinhanh/get-all-lich-hen`,
    getAuthHeader()
  );
};

const fetchAllUser = async () => {
  return axios.get(`/api/ktvchandoanhinhanh/get-all-user`, getAuthHeader());
};

const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("image", file);

  return axios.post("/api/upload-file/multiple", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
};

export{
    fetchAllPhieuChanDoan,
    updatePhieuChanDoanStatus,
    capNhatKetQuaChanDoan,
    // updatePhieuXetNghiemStatus,
    // capNhatKetQuaXetNghiem,
    // fetchCoSoVatChat,
    // fetchTrangThietBi,
    fetchAllUser,
    fetchAllLichHen,
    uploadFile,
};