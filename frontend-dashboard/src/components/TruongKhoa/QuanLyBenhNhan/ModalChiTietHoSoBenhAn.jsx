import React from "react";
import { Modal, Tabs, Descriptions, Table, Tag, Button } from "antd";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import moment from "moment";

const ModalChiTietHoSoBenhAn = ({
  openView,
  setOpenView,
  dataView,
  setDataView,
}) => {
  const onClose = () => {
    setOpenView(false);
    setDataView([]);
  };

  const renderTrangThai = (tt) => {
    if (tt === "completed") return <Tag color="green">Đã khám</Tag>;
    if (tt === "pending") return <Tag color="orange">Đang chờ</Tag>;
    return <Tag>{tt}</Tag>;
  };

  const renderTrangThaiThanhToan = (tt) => {
    return tt === "paid" ? (
      <Tag color="blue">Đã thanh toán</Tag>
    ) : (
      <Tag color="red">Chưa thanh toán</Tag>
    );
  };

  // Columns cho phiếu khám
  const columnsPhieuKham = [
    { title: "Lý do khám", dataIndex: "reasonForVisit", key: "reasonForVisit" },
    {
      title: "Tiền sử bệnh",
      dataIndex: "pastMedicalHistory",
      key: "pastMedicalHistory",
    },
    { title: "Chẩn đoán", dataIndex: "diagnosis", key: "diagnosis" },
    { title: "Kết luận", dataIndex: "conclusion", key: "conclusion" },
  ];

  // Columns cho đơn thuốc
  const columnsDonThuoc = [
    {
      title: "Tên thuốc",
      key: "name",
      render: (_, r) => r.medication?.name || "Không xác định",
    },
    { title: "Liều lượng", dataIndex: "dosage", key: "dosage" },
    { title: "Số lần/ngày", dataIndex: "frequency", key: "frequency" },
    { title: "Số ngày", dataIndex: "duration", key: "duration" },
    { title: "Ghi chú", dataIndex: "instructions", key: "instructions" },
  ];

  // Columns cho phiếu xét nghiệm
  // Columns cho phiếu xét nghiệm
  const columnsXetNghiem = [
    {
      title: "Tên xét nghiệm",
      render: (_, r) => r.laboratoryTestCategoryId?.name || "Không xác định",
    },
    {
      title: "Nhóm",
      render: (_, r) => r.laboratoryTestCategoryId?.group || "-",
    },
    {
      title: "Giá trị tham chiếu",
      render: (_, r) => r.laboratoryTestCategoryId?.referenceRange || "-",
    },
    {
      title: "Đơn vị",
      render: (_, r) => r.laboratoryTestCategoryId?.unit || "-",
    },
    {
      title: "Kết quả",
      render: (_, r) => r.laboratoryTestCategoryId?.result || "-",
    },
    {
      title: "Ghi chú",
      render: (_, r) => r.note || "-",
    },
    {
      title: "Ngày thực hiện",
      render: (_, r) => (r.performedAt ? moment(r.performedAt).format("DD/MM/YYYY") : "-"),
    },
    
  ];

  // Columns cho chẩn đoán hình ảnh
  const columnsChanDoanHinhAnh = [
    {
      title: "Tên chỉ định",
      render: (_, r) => r.imagingCategoryId?.name || "Không xác định",
    },
    {
      title: "Phương pháp",
      render: (_, r) => r.imagingCategoryId?.modality || "-",
    },
    {
      title: "Vùng cơ thể",
      render: (_, r) => r.imagingCategoryId?.bodyPart || "-",
    },
    {
      title: "Chẩn đoán",
      dataIndex: "clinicalDiagnosis",
      key: "clinicalDiagnosis",
    },
    { title: "Kết luận", dataIndex: "conclusion", key: "conclusion" },
    {
      title: "Hình ảnh",
      render: (_, r) =>
        r.images?.length > 0
          ? r.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt="imaging"
                style={{ width: 50, marginRight: 5 }}
              />
            ))
          : "Không có",
    },
    {
      title: "Ngày thực hiện",
      dataIndex: "performedAt",
      key: "performedAt",
      render: (text) => (text ? moment(text).format("DD/MM/YYYY") : "-"),
    },
    
  ];

  // Tải PDF
  const handleDownloadPDF = async (id) => {
    const element = document.getElementById(id);
    if (!element) return;

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pageWidth;
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    let position = 0;
    if (pdfHeight < pageHeight) {
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
    } else {
      let heightLeft = pdfHeight;
      while (heightLeft > 0) {
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
        if (heightLeft > 0) {
          pdf.addPage();
          position = -pageHeight;
        }
      }
    }

    pdf.save(`PatientProfile_${Date.now()}.pdf`);
  };

  return (
    <Modal
      title={<div style={{ textAlign: "center" }}>📝 Hồ sơ bệnh nhân</div>}
      open={openView}
      onCancel={onClose}
      footer={null}
      width={1100}
      centered
      bodyStyle={{ maxHeight: "80vh", overflowY: "auto", padding: "10px" }}
    >
      {dataView?.length > 0 ? (
        <Tabs>
          {dataView.map((item, index) => (
            <Tabs.TabPane
              tab={`#${index + 1} 🗓️ ${moment(item.scheduledDate).format(
                "DD/MM/YYYY"
              )} | ${item.scheduledTimeSlot}`}
              key={item._id}
            >
              <div style={{ textAlign: "center", marginBottom: 10 }}>
                <Button
                  style={{ width: "auto" }}
                  onClick={() => handleDownloadPDF(`printArea-${item._id}`)}
                  type="primary"
                >
                  ⬇️ Tải xuống PDF
                </Button>
              </div>

              <div id={`printArea-${item._id}`} style={{ padding: "20px" }}>
                <h4 style={{ textAlign: "center", marginBottom: "20px" }}>
                  📝 HỒ SƠ BỆNH NHÂN
                </h4>
                {/* Thông tin cá nhân + khám */}
                <Descriptions bordered column={2} size="small">
                  <Descriptions.Item label="Họ tên">
                    {item.patientProfileId?.fullName}
                  </Descriptions.Item>
                  <Descriptions.Item label="SĐT">
                    {item.patientProfileId?.phoneNumber}
                  </Descriptions.Item>
                  <Descriptions.Item label="Bác sĩ khám">
                    {item.doctorId?.fullName}
                  </Descriptions.Item>
                  <Descriptions.Item label="Trạng thái">
                    {renderTrangThai(item.status)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Thanh toán">
                    {renderTrangThaiThanhToan(item.paymentStatus)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Giá khám">
                    {item.price?.toLocaleString()} VNĐ
                  </Descriptions.Item>
                </Descriptions>

                {/* Phiếu khám */}
                <h4 style={{ marginTop: 20 }}>🧾 Phiếu khám bệnh</h4>
                <Table
                  columns={columnsPhieuKham}
                  dataSource={[item]}
                  pagination={false}
                  rowKey={() => item._id + "_phieu"}
                />

                {/* Đơn thuốc */}
                <h4 style={{ marginTop: 20 }}>💊 Đơn thuốc</h4>
                <Table
                  columns={columnsDonThuoc}
                  dataSource={item.prescriptionId?.items || []}
                  pagination={false}
                  rowKey={(_, i) => `${item._id}_thuoc_${i}`}
                  locale={{ emptyText: "Không có đơn thuốc" }}
                />

                {/* Phiếu xét nghiệm */}
                <h4 style={{ marginTop: 20 }}>🧪 Phiếu xét nghiệm</h4>
                {item.labTestOrders?.map((pxn, i) => (
                  <div
                    key={`${item._id}_xetnghiem_${i}`}
                    style={{ marginBottom: 20 }}
                  >
                    <h5>Phiếu #{i + 1}</h5>
                    <Table
                      columns={columnsXetNghiem}
                      dataSource={pxn.testItems || []}
                      pagination={false}
                      rowKey={(_, j) => `${item._id}_xetnghiem_${i}_${j}`}
                      locale={{ emptyText: "Không có dữ liệu xét nghiệm" }}
                    />
                  </div>
                ))}

                {/* Phiếu chẩn đoán hình ảnh */}
                <h4 style={{ marginTop: 20 }}>🖼️ Phiếu chẩn đoán hình ảnh</h4>
                {item.imagingOrders?.map((pcdha, i) => (
                  <div
                    key={`${item._id}_cdha_${i}`}
                    style={{ marginBottom: 20 }}
                  >
                    <h5>Phiếu #{i + 1}</h5>
                    <Table
                      columns={columnsChanDoanHinhAnh}
                      dataSource={pcdha.imagingItems || []} // <-- sửa ở đây
                      pagination={false}
                      rowKey={(_, j) => `${item._id}_cdha_${i}_${j}`}
                      locale={{ emptyText: "Không có dữ liệu hình ảnh" }}
                    />
                  </div>
                ))}
              </div>
            </Tabs.TabPane>
          ))}
        </Tabs>
      ) : (
        <p>Không có lịch khám nào.</p>
      )}
    </Modal>
  );
};

export default ModalChiTietHoSoBenhAn;
