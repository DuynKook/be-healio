import React, { useState } from "react";
import { Input, Button, Table, Card, Typography, message } from "antd";

const { Title } = Typography;

const mockDonThuoc = [
  {
    id: "DT001",
    tenBenhNhan: "Nguyễn Văn A",
    ngayKe: "2025-08-28",
    chiTiet: [
      { tenThuoc: "Paracetamol 500mg", soLuong: 10, donGia: 3000 },
      { tenThuoc: "Amoxicillin 500mg", soLuong: 20, donGia: 5000 },
    ],
  },
  {
    id: "DT002",
    tenBenhNhan: "Trần Thị B",
    ngayKe: "2025-08-25",
    chiTiet: [
      { tenThuoc: "Vitamin C 1000mg", soLuong: 5, donGia: 7000 },
      { tenThuoc: "Loratadine 10mg", soLuong: 7, donGia: 6000 },
    ],
  },
];

const BanThuoc = () => {
  const [searchValue, setSearchValue] = useState("");
  const [donThuocList, setDonThuocList] = useState(mockDonThuoc);
  const [selectedDonThuoc, setSelectedDonThuoc] = useState(null);

  const handleSearch = () => {
    const result = mockDonThuoc.filter(
      (item) =>
        item.id.toLowerCase().includes(searchValue.toLowerCase()) ||
        item.tenBenhNhan.toLowerCase().includes(searchValue.toLowerCase())
    );
    setDonThuocList(result);
    if (result.length === 0) {
      message.warning("Không tìm thấy đơn thuốc nào");
      setSelectedDonThuoc(null);
    }
  };

  const columnsDonThuoc = [
    { title: "Mã đơn", dataIndex: "id", key: "id" },
    { title: "Tên bệnh nhân", dataIndex: "tenBenhNhan", key: "tenBenhNhan" },
    { title: "Ngày kê", dataIndex: "ngayKe", key: "ngayKe" },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <Button type="link" onClick={() => setSelectedDonThuoc(record)}>
          Xem chi tiết
        </Button>
      ),
    },
  ];

  const columnsChiTiet = [
    { title: "Tên thuốc", dataIndex: "tenThuoc", key: "tenThuoc" },
    { title: "Số lượng", dataIndex: "soLuong", key: "soLuong" },
    {
      title: "Đơn giá (VNĐ)",
      dataIndex: "donGia",
      key: "donGia",
      render: (val) => val.toLocaleString(),
    },
    {
      title: "Thành tiền (VNĐ)",
      key: "thanhTien",
      render: (_, record) =>
        (record.soLuong * record.donGia).toLocaleString(),
    },
  ];

  const tongTien = selectedDonThuoc
    ? selectedDonThuoc.chiTiet.reduce(
        (sum, item) => sum + item.soLuong * item.donGia,
        0
      )
    : 0;

  return (
    <div style={{ padding: 20 }}>
      <Title level={3}>Chức năng bán thuốc</Title>

      {/* Tìm kiếm đơn thuốc */}
      <div style={{ display: "flex", gap: "8px", marginBottom: 16 }}>
        <Input
          placeholder="Nhập mã đơn hoặc tên bệnh nhân..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onPressEnter={handleSearch}
        />
        <Button type="primary" onClick={handleSearch}>
          Tìm kiếm
        </Button>
      </div>

      {/* Danh sách đơn thuốc */}
      <Table
        columns={columnsDonThuoc}
        dataSource={donThuocList}
        rowKey="id"
        pagination={false}
        style={{ marginBottom: 20 }}
      />

      {/* Chi tiết thuốc trong đơn */}
      {selectedDonThuoc && (
        <Card title={`Chi tiết đơn thuốc: ${selectedDonThuoc.id}`}>
          <Table
            columns={columnsChiTiet}
            dataSource={selectedDonThuoc.chiTiet}
            rowKey="tenThuoc"
            pagination={false}
          />
          <div
            style={{
              textAlign: "right",
              marginTop: 16,
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            Tổng tiền: {tongTien.toLocaleString()} VNĐ
          </div>
          <div style={{ textAlign: "right", marginTop: 12 }}>
            <Button type="primary" onClick={() => message.success("Đã bán thuốc!")}>
              Xác nhận bán
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default BanThuoc;
