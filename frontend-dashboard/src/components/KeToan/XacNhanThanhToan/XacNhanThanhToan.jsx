import React, { useState, useEffect, useRef } from "react";
import { Table, Button, Modal, message, Tag, Row, Col, Select } from "antd";

import SearchComponent from "components/Common/Search/SearchComponent";
import InvoiceTemplate from "../TemplateInvoice/HoaDonThanhToan";
import { useSelector } from "react-redux";
import {
  fetchAllLichHen,
  xacNhanThanhToan,
} from "../../../services/medicationRecord.api";
import { fetchAllPhieuChanDoan } from "../../../services/imagingDiagnosticForm.api";
import { fetchAllPhieuXetNghiem } from "../../../services/laboratoryTestRecord.api";

const XacNhanThanhToan = () => {
  const [data, setData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [invoiceVisible, setInvoiceVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [typeFilter, setTypeFilter] = useState("tatca");
  const invoiceRef = useRef(null);
  const user = useSelector((state) => state.account?.user);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [khamRes, xetNghiemRes, chanDoanRes] = await Promise.all([
        fetchAllLichHen(),
        fetchAllPhieuXetNghiem(),
        fetchAllPhieuChanDoan(),
      ]);

      // Khám bệnh (MedicalExamination) - giả sử vẫn như cũ
      const filteredKham = khamRes.data
        .filter((i) => i.paymentStatus !== "paid" && i.paymentStatus !== "free")
        .map((i) => ({ ...i, type: "kham_benh" }));

      // Xét nghiệm (LaboratoryTestRecord)
      const filteredXetNghiem = xetNghiemRes.data
        .filter((i) => i.paymentStatus !== "paid" && i.paymentStatus !== "free")
        .map((i) => ({ ...i, type: "xet_nghiem" }));

      // Chẩn đoán hình ảnh (ImagingDiagnosticForm)
      const filteredChanDoan = chanDoanRes.data
        .filter((i) => i.paymentStatus !== "paid" && i.paymentStatus !== "free")
        .map((i) => ({ ...i, type: "chan_doan_hinh_anh" }));

      setData([...filteredKham, ...filteredXetNghiem, ...filteredChanDoan]);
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

  const getStatusColor = (status) => {
    if (status === "unpaid") return "red";
    if (status === "deposit") return "orange";
    if (status === "paid") return "green";
    if (status === "free") return "blue";
    return "gray";
  };

  const handleConfirm = async () => {
    if (!selectedRecord) return;
    try {
      await xacNhanThanhToan({
        type: selectedRecord.type,
        id: selectedRecord._id,
        status: "da_thanh_toan",
      });
      message.success("Xác nhận thanh toán thành công");
      setModalVisible(false);
      setInvoiceVisible(true); // mở modal hóa đơn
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
      render: (_, record) => record.patientId?.fullName || "-",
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
        const date = record.orderDate || new Date();
        return new Date(date).toLocaleDateString();
      },
    },
    {
      title: "Trạng thái thanh toán",
      key: "statusPayment",
      render: (_, record) => {
        const status = record.paymentStatus || "unpaid";
        return <Tag color={getStatusColor(status)}>{status}</Tag>;
      },
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => {
        const status = record.paymentStatus || "unpaid";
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

  const filteredData = data.filter((record) => {
    const matchesSearch =
      record.patientId?.fullName
        ?.toLowerCase()
        .includes(searchValue.toLowerCase()) ||
      record.patientId?.email
        ?.toLowerCase()
        .includes(searchValue.toLowerCase()) ||
      record.patientId?.phoneNumber?.includes(searchValue);

    const matchesType = typeFilter === "tatca" || record.type === typeFilter;
    return matchesSearch && matchesType;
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
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={12}>
          <SearchComponent
            onSearch={setSearchValue}
            placeholder="Tìm bệnh nhân theo tên, email hoặc số điện thoại"
          />
        </Col>
        <Col xs={6}>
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
      </Row>

      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey={(record) => record._id}
        loading={loading}
      />

      {/* Modal xác nhận */}
      <Modal
        title="Xác nhận thanh toán"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <p>
          Bạn có chắc chắn muốn xác nhận thanh toán đã thực hiện cho phiếu này
          không?
        </p>
        <div
          style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}
        >
          <Button size="medium" onClick={() => setModalVisible(false)}>
            Hủy
          </Button>
          <Button size="medium" type="primary" onClick={handleConfirm}>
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
