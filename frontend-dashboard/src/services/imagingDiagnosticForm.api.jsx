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
  return axios.get(
    `/api/imaging-form/get-all-imagingDiagnosticForm`,
    getAuthHeader()
  );
};

//Cập nhật trạng thái phiếu chẩn đoán
const updatePhieuChanDoanStatus = async (id, trangThai) => {
  return axios.put(
    `/api/imaging-form/update-imagingDiagnosticForm-status/${id}/trang-thai`,
    { trangThai },
    getAuthHeader()
  );
};

// // Cập nhật kết quả chẩn đoán (kèm phòng + thiết bị)
const capNhatKetQuaChanDoan = async (id, danhSachChanDoan) => {
  return axios.put(
    `/api/imaging-form/update-imagingDiagnosticForm/${id}/ket-qua`,
    {
      danhSachChanDoan,
      // coSoVatChatId,
      // trangThietBiId
    },
    getAuthHeader()
  );
};

const guiChiDinhCanLamSang = (payload) => {
  return axios.post(
    `/api/imaging-form/create-imagingDiagnosticForm`,
    payload,
    getAuthHeader()
  );
};

export {
  fetchAllPhieuChanDoan,
  updatePhieuChanDoanStatus,
  capNhatKetQuaChanDoan,
  guiChiDinhCanLamSang,
};
