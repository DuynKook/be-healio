import React from "react";
import { Card } from "antd";
import "./Guide.scss";

const steps = [
  {
    title: "Bước 1: Chọn chuyên khoa",
    content: (
      <>
        <p>
          Truy cập hệ thống <strong>Healio</strong> và chọn chuyên khoa mà bạn
          muốn khám.
        </p>
      </>
    ),
  },
  {
    title: "Bước 2: Chọn bác sĩ",
    content: (
      <>
        <p>Xem danh sách bác sĩ theo chuyên khoa đã chọn, bao gồm:</p>
        <ul>
          <li>Thông tin cơ bản (họ tên, chức danh, kinh nghiệm).</li>
          <li>Khung giờ làm việc hiện tại của bác sĩ.</li>
        </ul>
        <p>Chọn bác sĩ phù hợp với nhu cầu khám của bạn.</p>
      </>
    ),
  },
  {
    title: "Bước 3: Chọn ngày khám",
    content: (
      <>
        <p>
          Chọn ngày khám trong lịch làm việc của bác sĩ. Hệ thống sẽ hiển thị:
        </p>
        <ul>
          <li>Ngày còn lịch trống.</li>
          <li>Trạng thái lịch (đủ chỗ hoặc còn trống).</li>
        </ul>
      </>
    ),
  },
  {
    title: "Bước 4: Chọn hình thức khám",
    content: (
      <>
        <ul>
          <li>
            <strong>Khám trực tiếp (offline):</strong> Đến khám tại cơ sở y tế.
          </li>
          <li>
            <strong>Khám trực tuyến (online):</strong> Tư vấn qua video trên ứng
            dụng Healio.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Bước 5: Chọn khung giờ khám",
    content: (
      <>
        <p>
          Chọn khung giờ phù hợp với bạn từ lịch làm việc của bác sĩ trong ngày
          đã chọn.
        </p>
      </>
    ),
  },
  {
    title: "Bước 6: Điền hoặc chỉnh sửa thông tin trong form",
    content: (
      <>
        <ul>
          <li>
            Điền đầy đủ thông tin bệnh nhân (họ tên, ngày sinh, giới tính, liên
            hệ…)
          </li>
          <li>
            Nếu đã có hồ sơ trước đó, bạn có thể chỉnh sửa hoặc xác nhận thông
            tin sẵn có.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Bước 7: Chọn hình thức thanh toán",
    content: (
      <>
        <p>
          <strong>Khám trực tiếp (offline):</strong>
        </p>
        <ul>
          <li>Thanh toán tại cơ sở: Bắt buộc đặt cọc 30% để giữ lịch.</li>
          <li>
            Thanh toán trực tuyến: Có thể chọn đặt cọc 30% hoặc thanh toán toàn
            bộ.
          </li>
        </ul>
        <p>
          <strong>Khám trực tuyến (online):</strong>
        </p>
        <ul>
          <li>Chỉ hỗ trợ thanh toán trực tuyến.</li>
          <li>Có thể chọn đặt cọc 30% hoặc thanh toán toàn bộ.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Bước 8: Xác nhận và nhận thông báo",
    content: (
      <>
        <ul>
          <li>
            Sau khi thanh toán thành công, hệ thống gửi xác nhận qua email và
            thông báo trong ứng dụng.
          </li>
          <li>
            Kiểm tra kỹ thời gian và địa điểm trước khi đến khám hoặc chuẩn bị
            cho buổi tư vấn trực tuyến.
          </li>
        </ul>
      </>
    ),
  },
];

const BookingGuidePage = () => {
  return (
    <div className="booking-guide-page">
      <h2>HƯỚNG DẪN ĐẶT LỊCH KHÁM TRÊN HEALIO</h2>

      {steps.map((step, index) => (
        <Card key={index} className="step-card">
          <h3>{step.title}</h3>
          <div className="step-content">{step.content}</div>
        </Card>
      ))}

      <div className="support-section">
        <p>
          Nếu có bất kỳ thắc mắc nào, vui lòng liên hệ tổng đài{" "}
          <strong>1900 xxxx</strong> để được hỗ trợ nhanh nhất.
        </p>
      </div>
    </div>
  );
};

export default BookingGuidePage;
