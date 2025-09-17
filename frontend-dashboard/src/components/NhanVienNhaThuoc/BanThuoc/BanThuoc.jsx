import React, { useState, useEffect } from "react";
import {
  Input,
  Button,
  Table,
  Card,
  Typography,
  message,
  Tag,
  Modal,
  Spin,
  Row,
  Col,
} from "antd";

import "./BanThuoc.scss";
import {
  confirmDispensePrescription,
  getPendingPrescriptions,
  getPrescriptionDetail,
} from "services/prescription.api";

const { Title } = Typography;

const BanThuoc = () => {
  const [searchValue, setSearchValue] = useState("");
  const [allDonThuoc, setAllDonThuoc] = useState([]); // dữ liệu gốc
  const [donThuocList, setDonThuocList] = useState([]); // dữ liệu hiển thị
  const [selectedDonThuoc, setSelectedDonThuoc] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchpendingPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await getPendingPrescriptions();
      console.log("Pending prescriptions:", res.data);
      const mapped = (res.data || []).map((p) => ({
        _id: p._id,
        tenBenhNhan:
          p.medicalExamination?.patientProfileId?.fullName ||
          p.patientId?.fullName ||
          "N/A",
        ngayKe: new Date(p.createdAt).toLocaleDateString("vi-VN"),
        status: p.status === "waiting_for_dispense" ? "Chờ phát" : "Đã phát",
        chiTiet: (p.items || []).map((i) => ({
          _id: i._id,
          tenThuoc: i.medication?.name || "N/A",
          soLuong: i.quantity,
          lieuDung: `${i.dosage} viên x ${i.frequency} lần/ngày x ${i.duration} ngày`,
          instructions: i.instructions,
          stock: i.medication?.stock || 0,
          price: i.medication?.price || 0,
        })),
      }));
      setAllDonThuoc(mapped);
      setDonThuocList(mapped);
    } catch (err) {
      message.error("Lỗi khi tải danh sách đơn thuốc!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchpendingPrescriptions();
  }, []);

  const handleSelectDonThuoc = async (record) => {
    try {
      setLoading(true);
      const res = await getPrescriptionDetail(record._id);
      const p = res.data;

      const mapped = {
        _id: p._id,
        tenBenhNhan:
          p.medicalExamination?.patientProfileId?.fullName ||
          p.patientId?.fullName ||
          "N/A",
        status: p.status === "waiting_for_dispense" ? "Chờ phát" : "Đã phát",
        chiTiet: (p.items || []).map((i) => ({
          _id: i._id,
          tenThuoc: i.medication?.name || "N/A",
          soLuong: i.quantity,
          lieuDung: `${i.dosage} viên x ${i.frequency} lần/ngày x ${i.duration} ngày`,
          instructions: i.instructions,
          stock: i.medication?.stock || 0,
          price: i.medication?.price || 0,
        })),
      };

      setSelectedDonThuoc(mapped);
    } catch (err) {
      message.error("Không tải được chi tiết đơn thuốc!");
    } finally {
      setLoading(false);
    }
  };

  // Tính tổng tiền
  const tinhTongTien = (chiTiet = []) =>
    chiTiet.reduce((sum, item) => sum + item.soLuong * item.price, 0);

  // Xác nhận phát thuốc
  const handlePhatThuoc = async () => {
    if (!selectedDonThuoc) return;

    const tongTien = tinhTongTien(selectedDonThuoc.chiTiet);

    Modal.confirm({
      title: "Xác nhận thanh toán",
      content: (
        <p>
          Tổng tiền cần thanh toán:{" "}
          <b>{tongTien.toLocaleString("vi-VN")} VND</b>
        </p>
      ),
      okText: "Xác nhận & Phát thuốc",
      cancelText: "Hủy",
      okButtonProps: { type: "primary", style: { width: "auto" } },
      cancelButtonProps: { style: { width: "auto" } },
      onOk: async () => {
        try {
          await confirmDispensePrescription({
            prescriptionId: selectedDonThuoc._id,
            dispensedItems: selectedDonThuoc.chiTiet.map((t) => ({
              itemId: t._id,
              quantity: t.soLuong,
            })),
          });
          message.success("Đã thanh toán & phát thuốc thành công!");
          fetchpendingPrescriptions();
          setSelectedDonThuoc(null);
        } catch (err) {
          message.error("Lỗi khi xác nhận phát thuốc!");
        }
      },
    });
  };

  // Cột danh sách đơn
  const columnsDonThuoc = [
    { title: "Mã đơn", dataIndex: "_id", key: "_id" },
    {
      title: "Bệnh nhân",
      key: "patient",
      dataIndex: "tenBenhNhan",
      render: (text) => text || "N/A",
    },
    { title: "Ngày kê", dataIndex: "ngayKe", key: "ngayKe" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status) =>
        status === "Chờ phát" ? (
          <Tag color="orange">{status}</Tag>
        ) : (
          <Tag color="green">{status}</Tag>
        ),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          disabled={record.status === "Đã phát"}
          onClick={() => handleSelectDonThuoc(record)}
        >
          Xem chi tiết
        </Button>
      ),
    },
  ];

  // Cột chi tiết đơn
  const columnsChiTiet = [
    { title: "Tên thuốc", dataIndex: "tenThuoc", key: "tenThuoc" },
    { title: "Số lượng", dataIndex: "soLuong", key: "soLuong" },
    { title: "Liều dùng", dataIndex: "lieuDung", key: "lieuDung" },
    { title: "Hướng dẫn", dataIndex: "instructions", key: "instructions" },
    { title: "Tồn kho", dataIndex: "stock", key: "stock" },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      render: (val) => `${val.toLocaleString("vi-VN")} VND`,
    },
    {
      title: "Thành tiền",
      key: "thanhTien",
      render: (_, record) =>
        `${(record.soLuong * record.price).toLocaleString("vi-VN")} VND`,
    },
  ];

  // Tìm kiếm
  const handleSearch = (val) => {
    if (!val) {
      setDonThuocList(allDonThuoc);
      return;
    }
    const result = allDonThuoc.filter(
      (item) =>
        item._id.toLowerCase().includes(val.toLowerCase()) ||
        item.tenBenhNhan.toLowerCase().includes(val.toLowerCase())
    );
    setDonThuocList(result);
    if (result.length === 0) {
      message.warning("Không tìm thấy đơn thuốc nào");
      setSelectedDonThuoc(null);
    }
  };

  return (
    <>
      <Row>
        <Col
          span={24}
          style={{
            padding: "10px 0 30px",
            fontSize: 20,
            textAlign: "center",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <span style={{ fontWeight: 600, color: "#2A95BF" }}>BÁN THUỐC</span>
        </Col>
      </Row>

      <Row
        justify="space-between"
        align="middle"
        style={{ marginBottom: 24, padding: "0 20px" }}
      >
        <Col>
          <Title level={4} style={{ margin: 0, color: "#555" }}>
            DANH SÁCH ĐƠN THUỐC CHỜ PHÁT
          </Title>
        </Col>
        <Col>
          <Input.Search
            placeholder="Nhập mã đơn hoặc tên bệnh nhân..."
            allowClear
            enterButton="Tìm đơn thuốc"
            size="large"
            value={searchValue}
            onChange={(e) => {
              const val = e.target.value;
              setSearchValue(val);
              if (!val) setDonThuocList(allDonThuoc);
            }}
            onSearch={handleSearch}
            style={{
              width: 700,
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          />
        </Col>
      </Row>

      <Spin spinning={loading}>
        <Row justify="center">
          <Col span={22}>
            <Table
              columns={columnsDonThuoc}
              dataSource={donThuocList}
              rowKey="_id"
              pagination={false}
              bordered
              size="middle"
              style={{ marginBottom: 20, borderRadius: 8, overflow: "hidden" }}
            />
          </Col>
        </Row>

        {/* Chi tiết đơn thuốc */}
        {selectedDonThuoc && (
          <Row justify="center">
            <Col span={20}>
              <Card
                title={`Chi tiết đơn thuốc: ${selectedDonThuoc._id} - ${selectedDonThuoc.tenBenhNhan}`}
                style={{
                  marginBottom: 24,
                  borderRadius: 8,
                  boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
                }}
              >
                <Table
                  columns={columnsChiTiet}
                  dataSource={selectedDonThuoc.chiTiet}
                  rowKey="_id"
                  pagination={false}
                  size="middle"
                  bordered
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between", // căn trái - phải
                    alignItems: "center", // căn giữa theo chiều dọc
                    marginTop: 16,
                  }}
                >
                  <p
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      margin: 0, // loại bỏ margin mặc định của <p>
                      lineHeight: "1.5", // đảm bảo vertical align chuẩn
                    }}
                  >
                    Tổng tiền:{" "}
                    {tinhTongTien(selectedDonThuoc.chiTiet).toLocaleString(
                      "vi-VN"
                    )}{" "}
                    VND
                  </p>
                  <Button
                    type="primary"
                    onClick={handlePhatThuoc}
                    disabled={selectedDonThuoc.status === "Đã phát"}
                    style={{
                      width: "auto",
                      display: "flex",
                      alignItems: "center",
                    }} // đảm bảo vertical center
                  >
                    Xác nhận thanh toán & phát thuốc
                  </Button>
                </div>
              </Card>
            </Col>
          </Row>
        )}
      </Spin>
    </>
  );
};

export default BanThuoc;
