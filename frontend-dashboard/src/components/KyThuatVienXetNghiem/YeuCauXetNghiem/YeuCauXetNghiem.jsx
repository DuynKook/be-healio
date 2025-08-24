import React, { useEffect, useState } from "react";
import { Table, Select, message, Tooltip, Button, Modal, Input, Descriptions } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { 
  fetchAllPhieuXetNghiem, 
  updatePhieuXetNghiemStatus,
  capNhatKetQuaXetNghiem,
  fetchCoSoVatChat,
  fetchTrangThietBi,
} from "../../../services/ktvxetnghiem/ktvxetnghiem.services";

const { Option } = Select;

const statusLabels = {
  cho_ket_qua: "Chờ kết quả",
  dang_thuc_hien: "Đang thực hiện",
  hoan_thanh: "Hoàn thành",
  huy: "Hủy",
};

const TestList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPhieu, setSelectedPhieu] = useState(null);
  const [danhSachXetNghiem, setDanhSachXetNghiem] = useState([]);
  const [coSoVatChatId, setCoSoVatChatId] = useState(null);
  const [trangThietBiId, setTrangThietBiId] = useState(null);
  const [listCoSoVatChat, setListCoSoVatChat] = useState([]);
  const [listTrangThietBi, setListTrangThietBi] = useState([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchAllPhieuXetNghiem();
      if (res.data) {
        const formatted = res.data.map((item, index) => ({
          ...item,
          soThuTu: index + 1,
          patientName: item.benhNhanId?.fullName,
          yearOfBirth: item.benhNhanId?.dateOfBirth
    ? new Date(item.benhNhanId.dateOfBirth).getFullYear()
    : "",
          address: item.benhNhanId?.address,
          doctorName: item.bacSiChiDinhId?.fullName,
          testDate: new Date(item.ngayChiDinh).toLocaleDateString("vi-VN"),
          status: item.trangThai,
        }));
        setData(formatted);
      }
    } catch (err) {
      message.error("Lấy dữ liệu thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // const loadCoSoVatChatVaTrangThietBi = async () => {
  //   try {
  //     const coSoRes = await fetchCoSoVatChat(); // API lấy danh sách phòng
  //     console.log("csvc", coSoRes);
  //     setListCoSoVatChat(coSoRes.data || []);

  //     const thietBiRes = await fetchTrangThietBi(); // API lấy danh sách thiết bị
  //     console.log("tbi", thietBiRes);
  //     setListTrangThietBi(thietBiRes.data || []);
  //   } catch (err) {
  //     message.error("Lấy danh sách phòng hoặc thiết bị thất bại");
  //   }
  // };

  // useEffect(() => {
  //   loadCoSoVatChatVaTrangThietBi();
  // }, []);

  const handleEdit = (record) => {
    setSelectedPhieu(record);
    // Sao chép danh sách xét nghiệm sang state
    setDanhSachXetNghiem(
      record.danhSachXetNghiem.map((item, index) => ({
        _id: item._id,   // giữ lại _id của xét nghiệm con
        key: index,
        stt: index + 1,
        tenXetNghiem: item.tenXetNghiem,
        ketQua: item.ketQua || "",
        ghiChu: item.ghiChu || "",
      }))
    );
    // setCoSoVatChatId(record.coSoVatChatId?._id || null);
    // setTrangThietBiId(record.trangThietBiId?._id || null);

    setModalVisible(true);
  };

  const handleInputChange = (key, field, value) => {
    const newData = danhSachXetNghiem.map((item) =>
      item.key === key ? { ...item, [field]: value } : item
    );
    setDanhSachXetNghiem(newData);
  };

  const handleSaveResults = async () => {
    try {
      console.log("Payload gửi lên:", {
      id: selectedPhieu._id,
      danhSachXetNghiem,
      // coSoVatChatId,
      // trangThietBiId
    });
      await capNhatKetQuaXetNghiem(selectedPhieu._id, danhSachXetNghiem);
      console.log("Kết quả lưu:", danhSachXetNghiem);
      message.success("Lưu kết quả thành công");
      setModalVisible(false);
      setSelectedPhieu(null);
      setDanhSachXetNghiem([]);
      // setCoSoVatChatId(null);
      // setTrangThietBiId(null);
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "Lưu kết quả thất bại");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updatePhieuXetNghiemStatus(id, newStatus);
      message.success("Cập nhật trạng thái thành công");
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  const columnsMain = [
    { title: "STT", dataIndex: "soThuTu", key: "soThuTu" },
    { title: "Bệnh nhân", dataIndex: "patientName", key: "patientName" },
    { title: "Bác sĩ chỉ định", dataIndex: "doctorName", key: "doctorName" },
    { title: "Ngày chỉ định", dataIndex: "testDate", key: "testDate" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status, record) => (
        <Select
          value={status}
          onChange={(value) => handleStatusChange(record._id, value)}
          style={{ width: 150 }}
        >
          {Object.keys(statusLabels).map((key) => (
            <Option key={key} value={key}>
              {statusLabels[key]}
            </Option>
          ))}
        </Select>
      ),
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Tooltip title="Nhập kết quả">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
        </Tooltip>
      ),
    },
  ];

  const columnsDetail = [
    { title: "STT", dataIndex: "stt", key: "stt", width: 60, align: "center" },
    { title: "Tên xét nghiệm", dataIndex: "tenXetNghiem", key: "tenXetNghiem", align: "center" },
    {
      title: "Kết quả",
      dataIndex: "ketQua",
      align: "center",
      key: "ketQua",
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(record.key, "ketQua", e.target.value)}
        />
      ),
    },
    {
      title: "Ghi chú",
      dataIndex: "ghiChu",
      align: "center",
      key: "ghiChu",
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(record.key, "ghiChu", e.target.value)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <div style={{ padding: "10px 0 20px", fontSize: "24px", textAlign: "center" }}>
        <span style={{ fontWeight: "550", color: "#2A95BF" }}>
          DANH SÁCH YÊU CẦU XÉT NGHIỆM
        </span>
      </div>

      <Table rowKey="_id" columns={columnsMain} dataSource={data} loading={loading} />

      <Modal
        open={modalVisible}
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            KẾT QUẢ XÉT NGHIỆM
          </div>
        }
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={900}
      >
        {selectedPhieu && (
          <>
            {/* Thông tin bệnh nhân */}
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 20 }}>
              <Descriptions.Item label="Họ tên">{selectedPhieu.patientName}</Descriptions.Item>
              <Descriptions.Item label="Năm sinh">{selectedPhieu.yearOfBirth || "N/A"}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ">{selectedPhieu.address || "N/A"}</Descriptions.Item>
              <Descriptions.Item label="Bác sĩ chỉ định">{selectedPhieu.doctorName}</Descriptions.Item>
              <Descriptions.Item label="Ngày chỉ định">{selectedPhieu.testDate}</Descriptions.Item>
              <Descriptions.Item label="Chẩn đoán">{selectedPhieu.chanDoan || "N/A"}</Descriptions.Item>
              {/* <Descriptions.Item label="Phòng">
                <Select
                  style={{ width: "100%" }}
                  value={coSoVatChatId}
                  onChange={(value) => setCoSoVatChatId(value)}
                  placeholder="Chọn phòng"
                >
                  {listCoSoVatChat.map((cs) => (
                    <Option key={cs._id} value={cs._id}>{cs.ten}</Option>
                  ))}
                </Select>
              </Descriptions.Item>
              <Descriptions.Item label="Thiết bị">
                <Select
                  style={{ width: "100%" }}
                  value={trangThietBiId}
                  onChange={(value) => setTrangThietBiId(value)}
                  placeholder="Chọn thiết bị"
                >
                  {listTrangThietBi.map((tb) => (
                    <Option key={tb._id} value={tb._id}>{tb.ten}</Option>
                  ))}
                </Select>
              </Descriptions.Item> */}
            </Descriptions>

            {/* Bảng danh sách xét nghiệm */}
            <Table
              rowKey="key"
              columns={columnsDetail}
              dataSource={danhSachXetNghiem}
              pagination={false}
              bordered
              size="small"
            />
          </>
        )}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
          <div
            style={{
              display: "flex",
              gap: 20,
              minWidth: 400,
              justifyContent: "space-between",
            }}
          >
            <Button type="primary" onClick={handleSaveResults}>
              Lưu kết quả
            </Button>
            <Button onClick={() => setModalVisible(false)}>Hủy</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TestList;
