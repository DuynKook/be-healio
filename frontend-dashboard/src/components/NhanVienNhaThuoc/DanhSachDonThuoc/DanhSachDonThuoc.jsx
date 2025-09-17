import React, { useEffect, useState } from "react";
import {
  Table,
  Input,
  Tag,
  Row,
  Col,
  Typography,
  Spin,
  message,
  Select,
} from "antd";
import { getListPrescription } from "services/prescription.api";
// import "./DanhSachDonThuoc.scss";

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

const DanhSachDonThuoc = () => {
  const [loading, setLoading] = useState(false);
  const [allDonThuoc, setAllDonThuoc] = useState([]); // dữ liệu gốc
  const [donThuocList, setDonThuocList] = useState([]); // dữ liệu hiển thị
  const [searchValue, setSearchValue] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await getListPrescription();
      const mapped = (res.data || []).map((p) => ({
        _id: p._id,
        tenBenhNhan:
          p.medicalExamination?.patientProfileId?.fullName ||
          p.patientId?.fullName ||
          "N/A",
        ngayKe: new Date(p.createdAt).toLocaleDateString("vi-VN"),
        status: mapStatus(p.status),
        paymentStatus: mapPaymentStatus(p.paymentStatus),
      }));
      setAllDonThuoc(mapped);
      setDonThuocList(mapped);
    } catch (err) {
      console.error("fetchPrescriptions error:", err);
      message.error("Không tải được danh sách đơn thuốc!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  // Map trạng thái
  const mapStatus = (status) => {
    switch (status) {
      case "new":
        return "Mới tạo";
      case "waiting_for_dispense":
        return "Chờ phát";
      case "dispensed":
        return "Đã phát";
      case "cancelled":
        return "Đã hủy";
      case "out_of_stock":
        return "Hết hàng";
      default:
        return "Khác";
    }
  };

  const mapPaymentStatus = (status) => {
    switch (status) {
      case "unpaid":
        return "Chưa thanh toán";
      case "paid":
        return "Đã thanh toán";
      default:
        return "Khác";
    }
  };

  // Bộ lọc trạng thái
  const handleFilterChange = (value) => {
    setFilterStatus(value);
    let filtered = [...allDonThuoc];

    if (value !== "ALL") {
      filtered = filtered.filter((item) => item.status === value);
    }

    // áp dụng cả search
    if (searchValue) {
      filtered = filtered.filter(
        (item) =>
          item._id.toLowerCase().includes(searchValue.toLowerCase()) ||
          item.tenBenhNhan.toLowerCase().includes(searchValue.toLowerCase())
      );
    }

    setDonThuocList(filtered);
  };

  // Tìm kiếm
  const handleSearch = (val) => {
    setSearchValue(val);
    let filtered = [...allDonThuoc];

    if (filterStatus !== "ALL") {
      filtered = filtered.filter((item) => item.status === filterStatus);
    }

    if (val) {
      filtered = filtered.filter(
        (item) =>
          item._id.toLowerCase().includes(val.toLowerCase()) ||
          item.tenBenhNhan.toLowerCase().includes(val.toLowerCase())
      );
    }

    setDonThuocList(filtered);
    if (filtered.length === 0) {
      message.warning("Không tìm thấy đơn thuốc nào");
    }
  };

  // Cột bảng
  const columns = [
    { title: "Mã đơn", dataIndex: "_id", key: "_id" },
    {
      title: "Bệnh nhân",
      key: "patient",
      dataIndex: "tenBenhNhan",
      render: (text) => text || "N/A",
    },
    { title: "Ngày kê", dataIndex: "ngayKe", key: "ngayKe" },
    {
      title: "Trạng thái đơn",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const color =
          status === "Chờ phát"
            ? "orange"
            : status === "Đã phát"
            ? "green"
            : status === "Đã hủy"
            ? "red"
            : "blue";
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Thanh toán",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (status) => {
        const color =
          status === "Chưa thanh toán"
            ? "red"
            : status === "Đã thanh toán"
            ? "green"
            : "orange";
        return <Tag color={color}>{status}</Tag>;
      },
    },
  ];

  return (
    <>
      <Row>
        <Col span={24} style={{ padding: "10px 0 30px", textAlign: "center" }}>
          <span style={{ fontWeight: 600, fontSize: 20, color: "#2A95BF" }}>
            DANH SÁCH ĐƠN THUỐC
          </span>
        </Col>
      </Row>

      <Row
        gutter={16}
        style={{ marginBottom: 24, padding: "0 20px" }}
        align="middle"
      >
        <Col>
          <Select
            value={filterStatus}
            onChange={handleFilterChange}
            style={{ width: 200 }}
          >
            <Option value="ALL">Tất cả trạng thái</Option>
            <Option value="Mới tạo">Mới tạo</Option>
            <Option value="Chờ phát">Chờ phát</Option>
            <Option value="Đã phát">Đã phát</Option>
            <Option value="Đã hủy">Đã hủy</Option>
            <Option value="Hết hàng">Hết hàng</Option>
          </Select>
        </Col>

        <Col flex="auto">
          <Search
            placeholder="Nhập mã đơn hoặc tên bệnh nhân..."
            allowClear
            enterButton="Tìm kiếm"
            size="large"
            onSearch={handleSearch}
            style={{
              width: "100%",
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
              columns={columns}
              dataSource={donThuocList}
              rowKey="_id"
              bordered
              size="middle"
              pagination={{ pageSize: 10 }}
              style={{ borderRadius: 8, overflow: "hidden" }}
            />
          </Col>
        </Row>
      </Spin>
    </>
  );
};

export default DanhSachDonThuoc;
