import React, { useState, useEffect, useRef } from "react";
import {
  Table,
  Button,
  Modal,
  message,
  Tag,
  Row,
  Col,
  Select,
  DatePicker,
} from "antd";
import dayjs from "dayjs";

import SearchComponent from "components/Common/Search/SearchComponent";
import InvoiceTemplate from "../TemplateInvoice/HoaDonThanhToan";
import { useSelector } from "react-redux";
import { fetchAllLichHen } from "services/medicationRecord.api";
import { fetchAllPhieuChanDoan } from "services/imagingDiagnosticForm.api";
import { fetchAllPhieuXetNghiem } from "services/laboratoryTestRecord.api";
import { capNhatThanhToanPhieuKham } from "services/medicationRecord.api";
import { capNhatTrangThaiThanhToanChanDoan } from "services/imagingDiagnosticForm.api";
import { capNhatTrangThaiThanhToanXetNghiem } from "services/laboratoryTestRecord.api";
import "./XacNhanThanhToan.scss";

const { RangePicker } = DatePicker;

const XacNhanThanhToan = () => {
  const [data, setData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [invoiceVisible, setInvoiceVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [typeFilter, setTypeFilter] = useState("tatca");
  const [paymentFilter, setPaymentFilter] = useState("tatca");
  const [dateRange, setDateRange] = useState([]);
  const invoiceRef = useRef(null);
  const user = useSelector((state) => state.account?.user);

  const getPatientInfo = (record) => {
    if (record.type === "kham_benh") {
      return record.patientProfileId || {};
    }
    if (record.type === "xet_nghiem" || record.type === "chan_doan_hinh_anh") {
      return (
        record.medicalExamination?.patientProfileId ||
        record.medicalExamination?.patientId ||
        {}
      );
    }
    return {};
  };
  const fetchData = async () => {
    try {
      setLoading(true);
      const [khamRes, xetNghiemRes, chanDoanRes] = await Promise.all([
        fetchAllLichHen(),
        fetchAllPhieuXetNghiem(),
        fetchAllPhieuChanDoan(),
      ]);

      const kham = khamRes.data.map((i) => ({ ...i, type: "kham_benh" }));
      const xn = xetNghiemRes.data.map((i) => ({ ...i, type: "xet_nghiem" }));
      const cd = chanDoanRes.data.map((i) => ({
        ...i,
        type: "chan_doan_hinh_anh",
      }));

      setData([...kham, ...xn, ...cd]);
    } catch (error) {
      console.error(error);
      message.error("Lấy danh sách phiếu thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleConfirm = async () => {
    if (!selectedRecord) return;
    try {
      const { type, _id } = selectedRecord;

      if (type === "kham_benh") {
        await capNhatThanhToanPhieuKham({ id: _id, status: "paid" });
      } else if (type === "xet_nghiem") {
        await capNhatTrangThaiThanhToanXetNghiem({ id: _id, status: "paid" });
      } else if (type === "chan_doan_hinh_anh") {
        await capNhatTrangThaiThanhToanChanDoan({ id: _id, status: "paid" });
      }

      message.success("Xác nhận thanh toán thành công!");
      setModalVisible(false);
      setInvoiceVisible(true);
      fetchData();
    } catch (error) {
      console.error(error);
      message.error("Xác nhận thất bại");
    }
  };
  const columns = [
    {
      title: "STT",
      key: "stt",
      render: (_, __, index) => index + 1,
    },
    {
      title: "Tên bệnh nhân",
      key: "name",
      render: (_, record) => getPatientInfo(record).fullName || "-",
    },
    {
      title: "Loại phiếu",
      key: "type",
      render: (_, record) => {
        if (record.type === "kham_benh") return "Khám bệnh";
        if (record.type === "xet_nghiem") return "Xét nghiệm";
        if (record.type === "chan_doan_hinh_anh") return "Chẩn đoán hình ảnh";
        return "-";
      },
    },
    {
      title: "Ngày chỉ định",
      key: "orderDate",
      render: (_, record) => {
        const date =
          record.orderDate ||
          record.medicalExaminationId?.scheduledDate ||
          record.createdAt ||
          new Date();
        return new Date(date).toLocaleDateString("vi-VN");
      },
    },
    {
      title: "Trạng thái thanh toán",
      key: "statusPayment",
      render: (_, record) => {
        const mapPayment = {
          pending: { text: "Chưa thanh toán", color: "red" },
          deposit: { text: "Đã đặt cọc", color: "orange" },
          paid: { text: "Đã thanh toán", color: "green" },
          free: { text: "Miễn phí", color: "blue" },
        };
        const p = mapPayment[record.paymentStatus] || {
          text: "Không rõ",
          color: "gray",
        };
        return <Tag color={p.color}>{p.text}</Tag>;
      },
    },
    {
      title: "Trạng thái phiếu",
      key: "status",
      render: (_, record) => {
        const mapStatus = {
          pending: { text: "Chờ khám", color: "orange" },
          in_progress: { text: "Đang khám", color: "blue" },
          completed: { text: "Đã khám", color: "green" },
          cancelled: { text: "Đã hủy", color: "red" },
        };
        const s = mapStatus[record.status] || {
          text: "Không rõ",
          color: "gray",
        };
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },

    {
      title: "Hành động",
      key: "action",
      render: (_, record) => {
        const status = record.paymentStatus || "pending";
        return (
          <div style={{ display: "flex", gap: "8px" }}>
            {status !== "paid" ? (
              <Button
                type="primary"
                onClick={() => {
                  setSelectedRecord(record);
                  setModalVisible(true);
                }}
              >
                Xác nhận đã thanh toán
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setSelectedRecord(record);
                  setInvoiceVisible(true);
                }}
              >
                In hóa đơn
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  // --- lọc dữ liệu ---
  const filteredData = data
    .filter((record) => {
      const patient = getPatientInfo(record);
      const matchesSearch =
        patient.fullName?.toLowerCase().includes(searchValue.toLowerCase()) ||
        patient.email?.toLowerCase().includes(searchValue.toLowerCase()) ||
        patient.phoneNumber?.includes(searchValue);

      const matchesType = typeFilter === "tatca" || record.type === typeFilter;
      const matchesPayment =
        paymentFilter === "tatca" || record.paymentStatus === paymentFilter;

      const matchesDate =
        dateRange.length === 0 ||
        (record.orderDate &&
          dayjs(record.orderDate).isBetween(
            dateRange[0],
            dateRange[1],
            "day",
            "[]"
          ));

      return matchesSearch && matchesType && matchesPayment && matchesDate;
    })
    // --- sắp xếp: pending > deposit > free > paid ---
    .sort((a, b) => {
      const order = { pending: 1, deposit: 2, free: 3, paid: 4 };
      return (order[a.paymentStatus] || 5) - (order[b.paymentStatus] || 5);
    });

  const handlePrintInvoice = () => {
    const printContents = invoiceRef.current.innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  return (
    <>
      <Row>
        <Col
          span={12}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "left" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            DANH SÁCH LỊCH HẸN
          </span>
        </Col>
        <Col
          xs={12}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "right" }}
        >
          <SearchComponent
            onSearch={setSearchValue}
            placeholder="Tìm bệnh nhân theo tên, email hoặc số điện thoại"
          />
        </Col>
      </Row>

      <Row
        gutter={[16, 16]}
        justify="center"
        style={{ marginBottom: 20, textAlign: "center" }}
      >
        {/* Loại phiếu */}
        <Col xs={24} sm={8} md={6}>
          <Select
            value={typeFilter}
            onChange={setTypeFilter}
            style={{ width: "100%" }}
            options={[
              { value: "tatca", label: "Tất cả loại phiếu" },
              { value: "kham_benh", label: "Khám bệnh" },
              { value: "xet_nghiem", label: "Xét nghiệm" },
              { value: "chan_doan_hinh_anh", label: "Chẩn đoán hình ảnh" },
            ]}
          />
        </Col>

        {/* Trạng thái thanh toán */}
        <Col xs={24} sm={8} md={6}>
          <Select
            value={paymentFilter}
            onChange={setPaymentFilter}
            style={{ width: "100%" }}
            options={[
              { value: "tatca", label: "Tất cả trạng thái" },
              { value: "pending", label: "Chưa thanh toán" },
              { value: "deposit", label: "Đã đặt cọc" },
              { value: "free", label: "Miễn phí" },
              { value: "paid", label: "Đã thanh toán" },
            ]}
          />
        </Col>

        {/* Khoảng ngày */}
        <Col xs={24} sm={8} md={8}>
          <RangePicker
            format="DD/MM/YYYY"
            onChange={(values) => setDateRange(values || [])}
            style={{ width: "100%" }}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey={(record) => record._id}
        loading={loading}
        pagination={{ pageSize: 5 }}
      />

      {/* Modal xác nhận */}
      <Modal
        title="Xác nhận thanh toán"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <p>Bạn có chắc chắn muốn xác nhận thanh toán cho phiếu này?</p>
        <div
          style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}
        >
          <Button onClick={() => setModalVisible(false)}>Hủy</Button>
          <Button type="primary" onClick={handleConfirm}>
            Xác nhận
          </Button>
        </div>
      </Modal>

      {/* Modal hóa đơn */}
      <Modal
        open={invoiceVisible}
        onCancel={() => setInvoiceVisible(false)}
        footer={
          <div
            style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}
          >
            <Button onClick={() => setInvoiceVisible(false)}>Đóng</Button>
            <Button type="primary" onClick={handlePrintInvoice}>
              Xuất phiếu thu
            </Button>
          </div>
        }
        width={1000}
        bodyStyle={{ padding: 20 }}
      >
        {selectedRecord && (
          <InvoiceTemplate
            record={selectedRecord}
            ref={invoiceRef}
            user={user}
          />
        )}
      </Modal>
    </>
  );
};

export default XacNhanThanhToan;
