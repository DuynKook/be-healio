import React from "react";

const PrescriptionPrint = React.forwardRef(({ data }, ref) => {
  return (
    <div
      ref={ref}
      style={{
        fontSize: "14px",
        fontFamily: "'Roboto', sans-serif",
        color: "#000",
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
        {/* Logo + tên sở y tế bên trái */}
        <div style={{ display: "flex", textAlign: "left" }}>
          <img
            src="/assets/images/logo/healio_logo-removebg-preview.png"
            alt="Logo bệnh viện"
            style={{ height: 60 }}
          />
          <div>
            <h5 style={{ margin: 0 }}>SỞ Y TẾ TP.HCM</h5>
            <p style={{ margin: 0, fontSize: "13px" }}>
              Phòng khám đa khoa ABC
            </p>
            <p style={{ margin: 0, fontSize: "12px" }}>
              123 Đường Sức Khỏe, Quận 1, TP.HCM
            </p>
          </div>
        </div>

        {/* Số hồ sơ góc phải */}
        <div style={{ textAlign: "right", fontSize: "13px" }}>
          <p style={{ margin: 0 }}>
            <strong>Số hồ sơ:</strong>{" "}
            {data.medicalRecordNo || ".............."}
          </p>
        </div>
      </div>

      {/* TIÊU ĐỀ */}
      <h2
        style={{
          textAlign: "center",
          textDecoration: "underline",
          margin: "15px 0",
          fontFamily: "'Playfair Display', serif",
        }}
      >
        ĐƠN THUỐC
      </h2>

      {/* THÔNG TIN BỆNH NHÂN */}
      <table style={{ width: "100%", marginBottom: 10 }}>
        <tbody>
          <tr>
            <td>
              <strong>Họ tên:</strong> {data.patientName}
            </td>
            <td>
              <strong>Giới tính:</strong> {data.gender}
            </td>
            <td>
              <strong>Ngày sinh:</strong> {data.patientDOB}
            </td>
          </tr>
          <tr>
            <td>
              <strong>Khoa:</strong> {data.department}
            </td>
            <td colSpan={2}>
              <strong>Bác sĩ:</strong> {data.doctorName}
            </td>
          </tr>
          <tr>
            <td colSpan={3}>
              <strong>Ngày in:</strong> {data.date}
            </td>
          </tr>
          <tr>
            <td colSpan={3}>
              <strong>Chẩn đoán:</strong>{" "}
              {data.diagnosis || "............................"}
            </td>
          </tr>
        </tbody>
      </table>

      {/* BẢNG THUỐC */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: 20,
        }}
      >
        <thead>
          <tr>
            <th style={headerCell}>STT</th>
            <th style={headerCell}>Tên thuốc / Hàm lượng</th>
            <th style={headerCell}>Liều lượng</th>
            <th style={headerCell}>Số ngày</th>
            <th style={headerCell}>Số lần/ngày</th>
            <th style={headerCell}>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index}>
              <td style={bodyCell}>{index + 1}</td>
              <td style={bodyCell}>{item.medication.name}</td>
              <td style={bodyCell}>{item.dosage}</td>
              <td style={bodyCell}>{item.duration}</td>
              <td style={bodyCell}>{item.frequency}</td>
              <td style={bodyCell}>{item.instructions}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* TỔNG TIỀN */}
      <div style={{ textAlign: "right", marginBottom: 30 }}>
        <strong>Tổng tiền: {data.totalPrice.toLocaleString()} VND</strong>
      </div>

      {/* LỜI DẶN */}
      {data.doctorInstructions && (
        <div style={{ marginTop: "20px" }}>
          <strong>Lời dặn của bác sĩ:</strong>
          <p style={{ whiteSpace: "pre-line" }}>{data.doctorInstructions}</p>
        </div>
      )}

      {/* CHỮ KÝ */}
      <div style={{ textAlign: "right" }}>
        <p>
          Ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm{" "}
          {new Date().getFullYear()}
        </p>
        <p style={{ marginBottom: "60px" }}>Bác sĩ điều trị</p>
        <p>__________________________________________________</p>
      </div>
    </div>
  );
});

const headerCell = {
  border: "1px solid #000",
  padding: "6px",
  fontWeight: "bold",
  textAlign: "center",
};

const bodyCell = {
  border: "1px solid #000",
  padding: "6px",
  textAlign: "center",
};

export default PrescriptionPrint;
