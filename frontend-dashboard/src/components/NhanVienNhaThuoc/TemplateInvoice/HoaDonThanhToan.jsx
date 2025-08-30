import React from "react";
import { QRCodeSVG } from "qrcode.react";

const InvoiceTemplate = React.forwardRef(({ record, user }, ref) => {
  if (!record) return null;

  const amount = record.amountPaid || record.totalPrice || 0;

  const numberToWords = (num) => {
    return `${num.toLocaleString("vi-VN")} đồng`;
  };

  const pStyle = { margin: "2px 0" }; // style chung cho <p>

  return (
    <div
      ref={ref}
      style={{
        fontSize: "14px",
        fontFamily: "Times New Roman, serif",
        color: "#000",
        lineHeight: 1.4,
      }}
    >
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div style={{ display: "flex", textAlign: "left" }}>
          <img
            src="/assets/images/logo/healio_logo-removebg-preview.png"
            alt="Logo bệnh viện"
            style={{ height: 60 }}
          />
          <div style={{ marginLeft: 10 }}>
            <h5 style={{ margin: 0 }}>SỞ Y TẾ TP.HCM</h5>
            <p style={{ ...pStyle, fontSize: "13px" }}>
              Phòng khám đa khoa ABC
            </p>
            <p style={{ ...pStyle, fontSize: "12px" }}>
              123 Đường Sức Khỏe, Quận 1, TP.HCM
            </p>
          </div>
        </div>
        <div style={{ textAlign: "right", fontSize: "13px" }}>
          <p style={pStyle}>
            <strong>Số:</strong> {record.invoiceNo || "...."}
          </p>
          <p style={pStyle}>
            <strong>Đối tượng:</strong> {record.doiTuong || "...."}
          </p>
          <p style={pStyle}>
            <strong>Mã y tế:</strong> {record.maYTe || "...."}
          </p>
        </div>
      </div>

      {/* TIÊU ĐỀ */}
      <h2 style={{ textAlign: "center", margin: "15px 0 8px 0" }}>PHIẾU THU</h2>
      <p style={{ ...pStyle, textAlign: "center", marginBottom: 15 }}>
        Ngày {new Date().toLocaleDateString("vi-VN")}
      </p>

      {/* THÔNG TIN NGƯỜI NỘP */}
      <p style={pStyle}>
        <strong>Họ và tên người nộp tiền:</strong>{" "}
        {record.patientProfileId?.fullName || record.patientName || "...."} --{" "}
        <strong>SDT:</strong> {record.patientProfileId?.phoneNumber || "...."}
      </p>
      <p style={pStyle}>
        <strong>Địa chỉ:</strong>{" "}
        {record.patientProfileId?.address
          ? `${record.patientProfileId.address.streetDetail}, ${record.patientProfileId.address.ward}, ${record.patientProfileId.address.district}, ${record.patientProfileId.address.province}`
          : "............................................................................."}
      </p>

      <p style={pStyle}>
        <strong>Vào khoa:</strong>{" "}
        {record.departmentId?.name || record.department || "...."}
      </p>
      <p style={pStyle}>
        <strong>Nội dung:</strong>{" "}
        {record.noiDung || "Thanh toán chi phí khám, chữa bệnh, thuốc"}
      </p>
      <p style={pStyle}>
        <strong>Số tiền:</strong> {amount.toLocaleString("vi-VN")} đồng
      </p>
      <p style={pStyle}>
        <strong>Bằng chữ:</strong> {numberToWords(amount)}
      </p>

      {/* CHỮ KÝ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 25,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p style={pStyle}>
            <strong>Người nộp tiền</strong>
          </p>
          <p style={{ ...pStyle, fontStyle: "italic" }}>(Ký, họ tên)</p>
          <p style={{ marginTop: 45 }}>
            {record.patientProfileId?.fullName || record.patientName || ""}
          </p>
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={pStyle}>
            <strong>Nhân viên tài chính</strong>
          </p>
          <p style={{ ...pStyle, fontStyle: "italic" }}>(Ký, họ tên)</p>
          <p style={{ marginTop: 45 }}>{user.fullName || "................"}</p>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ marginTop: 30, fontSize: "12px" }}>
        <p style={pStyle}>Ngày in: {new Date().toLocaleString("vi-VN")}</p>
        <p style={pStyle}>
          Website tra cứu kết quả: <u>phongkhamhealio.vn</u>
        </p>
        <p style={{ ...pStyle, fontStyle: "italic" }}>
          Lưu ý: Bệnh nhân cần xuất hóa đơn điện tử, vui lòng quét QRCode hoặc
          liên hệ quầy thu viện phí trong vòng 24 giờ làm việc.
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "40px",
            marginTop: "20px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <QRCodeSVG
              value={`https://your-system.com/payment/${record._id}`}
              size={100}
              bgColor="#ffffff"
              fgColor="#000000"
            />
            <div style={{ marginTop: "8px", fontSize: "12px", color: "#555" }}>
              QR code thanh toán
            </div>
          </div>

          <div style={{ textAlign: "center" }}>
            <QRCodeSVG
              value={`https://your-system.com/invoice/${record._id}`}
              size={100}
              bgColor="#ffffff"
              fgColor="#000000"
            />
            <div style={{ marginTop: "8px", fontSize: "12px", color: "#555" }}>
              QR code tra cứu hóa đơn
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default InvoiceTemplate;
