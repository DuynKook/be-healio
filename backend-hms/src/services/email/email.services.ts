import fs from "fs";
import path from "path";
import mailer from "utils/mailer";

const formatCurrency = (value) => {
  if (value == null) return "0 VNĐ";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
  })
    .format(value)
    .replace("₫", "VNĐ"); // đổi ký hiệu nếu bạn muốn VNĐ thay vì ₫
};

const sendAppointmentConfirmationEmail = async ({
  email,
  hoTen,
  ngayKham,
  gioKham,
  hinhThucKham,
  tenBacSi,
  khoa,
  diaChi,
  soThuTu,
  giaKham,
  daThanhToan,
  soTienConLai,
}) => {
  const templatePath = path.join(
    __dirname,
    "../../templates/booking-confirmation.html"
  );
  let html = fs.readFileSync(templatePath, "utf-8");

  html = html
    .replace("{{soThuTu}}", soThuTu || "N/A")
    .replace("{{hoTen}}", hoTen)
    .replace("{{ngayKham}}", ngayKham)
    .replace("{{gioKham}}", gioKham)
    .replace("{{hinhThucKham}}", hinhThucKham)
    .replace("{{tenBacSi}}", tenBacSi)
    .replace("{{khoa}}", khoa)
    .replace("{{diaChi}}", diaChi || "N/A")
    .replace("{{giaKham}}", formatCurrency(giaKham))
    .replace("{{daThanhToan}}", formatCurrency(daThanhToan))
    .replace("{{soTienConLai}}", formatCurrency(soTienConLai));

  await mailer.sendMail(email, "Xác nhận lịch khám thành công", html);
};

const sendAppointmentCancellationEmail = async ({
  email,
  hoTen,
  ngayKham,
  gioKham,
  hinhThucKham,
  tenBacSi,
  khoa,
  diaChi,
  soThuTu,
  lyDoHuy,
  linkDatLich = "https://healio.vn/dat-lich",
}) => {
  const templatePath = path.join(
    __dirname,
    "../../templates/cancel-booking-notification.html"
  );

  let html = fs.readFileSync(templatePath, "utf-8");

  html = html
    .replace(/{{hoTen}}/g, hoTen)
    .replace(/{{ngayKham}}/g, ngayKham)
    .replace(/{{gioKham}}/g, gioKham)
    .replace(/{{hinhThucKham}}/g, hinhThucKham)
    .replace(/{{tenBacSi}}/g, tenBacSi)
    .replace(/{{khoa}}/g, khoa)
    .replace(/{{diaChi}}/g, diaChi || "N/A")
    .replace(/{{soThuTu}}/g, soThuTu || "N/A")
    .replace(/{{lyDoHuy}}/g, lyDoHuy)
    .replace(/{{linkDatLich}}/g, linkDatLich);

  await mailer.sendMail(email, "Thông báo hủy lịch khám", html, {
    cc: "dieuphoi@healio.vn",
  });
};
const sendWelcomeEmail = async ({
  fullName,
  username,
  email,
  password,
  roleName,  // thêm roleName
}: {
  fullName: string;
  username: string;
  email: string;
  password: string;
  roleName: string;
}) => {
  try {
    const templatePath = path.join(__dirname, "../../templates/create-user-notification.html");
    let html = fs.readFileSync(templatePath, "utf-8");

    html = html
      .replace(/{{fullName}}/g, fullName)
      .replace(/{{username}}/g, username)
      .replace(/{{password}}/g, password)
      .replace(/{{email}}/g, email)
      .replace(/{{roleName}}/g, roleName);

    await mailer.sendMail(email, "Tài khoản của bạn đã được tạo", html);
    console.log(`Đã gửi email chào mừng đến ${email}`);
  } catch (err: any) {
    console.error("Lỗi gửi email chào mừng:", err.message);
  }
};

const sendEmailResult = async ({
  email,
  hoTenBN,
  tenBacSi,
  khoa,
  ngayKham,
  gioKham,
  hinhThucKham,
  soThuTu,
  lyDoKham,
  tienSu,
  chuanDoan,
  ketLuan,
  donThuoc = [],
}) => {
  const templatePath = path.join(
    __dirname,
    "../../templates/result-notification.html"
  );
  let html = fs.readFileSync(templatePath, "utf8");

  const thuocHTML =
    donThuoc.length > 0
      ? `
      <table style="width: 100%; border-collapse: collapse; margin-top: 10px; text-align: center;">
        <thead>
          <tr style="background-color: #009688; color: #fff;">
            <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Tên thuốc</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Liều lượng</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Lần/ngày</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Số ngày</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: center;">Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${donThuoc
            .map(
              (t) => `
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px;">${
                t.tenThuoc
              }</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${
                t.lieuLuong
              }</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${
                t.soLanDungTrongNgay
              }</td>
              <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${
                t.soNgayDung
              }</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${
                t.ghiChu || ""
              }</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`
      : "<p>Không có đơn thuốc</p>";

  html = html
    .replace("{{hoTenBN}}", hoTenBN)
    .replace("{{tenBacSi}}", tenBacSi)
    .replace("{{khoa}}", khoa)
    .replace("{{ngayKham}}", ngayKham)
    .replace("{{gioKham}}", gioKham)
    .replace("{{hinhThucKham}}", hinhThucKham)
    .replace("{{soThuTu}}", soThuTu || "N/A")
    .replace("{{lyDoKham}}", lyDoKham)
    .replace("{{tienSu}}", tienSu)
    .replace("{{chuanDoan}}", chuanDoan)
    .replace("{{ketLuan}}", ketLuan)
    .replace("{{thuocHTML}}", thuocHTML)
    .replace("{{namHienTai}}", String(new Date().getFullYear()));

  await mailer.sendMail(email, "Kết quả khám bệnh", html, {
    cc: "dieuphoi@healio.vn",
  });

  return { success: true };
};

export {
  sendAppointmentConfirmationEmail,
  sendAppointmentCancellationEmail,
  sendEmailResult,
  sendWelcomeEmail,
};

