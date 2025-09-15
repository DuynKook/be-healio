import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import QRCode from "react-qr-code";

import Header from "components/Header/Header";
import Footer from "components/Footer/Footer";

import { Card, Button, Spin, notification, Row, Col, Descriptions } from "antd";
import dayjs from "dayjs";

import "./ThongBao.css";
import {
  handleCheckPaymentExist,
  handleCreatePayment,
} from "../../services/payment.api";
import { sendAppointmentConfirmationEmail } from "../../services/email.api";
import { fetchMedicalExaminationById } from "../../services/medicalRecord.api";

const parseVNPayDate = (raw) => {
  const year = parseInt(raw.slice(0, 4));
  const month = parseInt(raw.slice(4, 6)) - 1;
  const day = parseInt(raw.slice(6, 8));
  const hour = parseInt(raw.slice(8, 10));
  const minute = parseInt(raw.slice(10, 12));
  const second = parseInt(raw.slice(12, 14));
  return new Date(year, month, day, hour, minute, second);
};

const utf8ToBase64 = (str) => {
  return window.btoa(unescape(encodeURIComponent(str)));
};

const PaymentNotificationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState("Đang xử lý kết quả thanh toán...");
  const [appointmentInfo, setAppointmentInfo] = useState(null);
  const [countdown, setCountdown] = useState("");
  const [notifiedcancelled, setNotifiedcancelled] = useState(false);

  // ========== Handle response từ VNPay ==========
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const vnp_ResponseCode = queryParams.get("vnp_ResponseCode");
    if (!vnp_ResponseCode) {
      setStatus(false);
      setMessage("Không có thông tin thanh toán để xử lý.");
      return;
    }

    const vnp_TxnRef = queryParams.get("vnp_TxnRef");
    const vnp_Amount = queryParams.get("vnp_Amount");
    const vnp_PayDate = queryParams.get("vnp_PayDate");

    const gatewayResponse = {};
    queryParams.forEach((value, key) => {
      gatewayResponse[key] = value;
    });

    const handleSuccess = async () => {
      setMessage("Đang kiểm tra trạng thái giao dịch...");

      try {
        const vnpTxnRef = queryParams.get("vnp_TxnRef");
        // localStorage.removeItem("vnpTxnRef");
        const response = await handleCheckPaymentExist(vnpTxnRef);
        if (response?.data?.exists) {
          setStatus(true);
          setMessage("Thanh toán đã được xác nhận trước đó.");
          notification.info({
            message: "Thông báo",
            description: "Bạn đã thanh toán và xác nhận trước đó.",
          });
          return;
        } else {
          setMessage("Đang lưu thông tin thanh toán...");

          // Tách maLichKham từ txnRef
          const actualMaLichKham = vnpTxnRef.split("-")[0];
          const amount = Number(vnp_Amount) / 100;

          const payload = {
            medicalExaminationId: actualMaLichKham,
            method: "vnpay",
            amount,
            status: "success",
            payDate: parseVNPayDate(vnp_PayDate),
            gatewayResponse,
            txnRef: vnpTxnRef,
          };

          const res = await handleCreatePayment(payload);
          if (res?.success && vnp_ResponseCode === "00") {
            setStatus(true);
            setMessage("Thanh toán thành công!");
            setAppointmentInfo(res.appointmentInfo || null);

            // Lấy trạng thái thanh toán trực tiếp từ server trả về
            const paymentStatus =
              res.appointmentInfo?.paymentStatus || "pending";

            notification.success({
              message: "Thanh toán thành công",
              description: `Trạng thái thanh toán: ${paymentStatus}`,
            });

            // Gửi mail xác nhận ...
            await sendAppointmentConfirmationEmail({
              email: res.appointmentInfo.patientEmail,
              hoTen: res.appointmentInfo.patientName,
              ngayKham: dayjs(res.appointmentInfo.appointmentDate).format(
                "DD/MM/YYYY"
              ),
              gioKham: res.appointmentInfo.appointmentTime,
              hinhThucKham:
                res.appointmentInfo.consultationType === "online"
                  ? "Khám trực tuyến"
                  : "Khám tại cơ sở",
              tenBacSi: res.appointmentInfo.doctorName,
              khoa: res.appointmentInfo.department,
              diaChi: res.appointmentInfo.location,
              soThuTu: res.appointmentInfo.queueNumber,
              giaKham: res.appointmentInfo.discountedPrice,
              daThanhToan: res.appointmentInfo.amount,
              soTienConLai:
                res.appointmentInfo.discountedPrice -
                res.appointmentInfo.amount,
            });
          } else {
            setStatus(false);
            setMessage(res?.message || "Không lưu được thanh toán.");
            notification.warning({
              message: "Thanh toán chưa hoàn tất",
              description: res?.message || "Hệ thống không thể lưu thanh toán.",
            });
          }
        }
      } catch (err) {
        console.error("Lỗi khi lưu thanh toán:", err);
        setStatus(false);
        setMessage(
          "Thanh toán thất bại! Vui lòng thử lại hoặc liên hệ hỗ trợ."
        );
        notification.error({
          message: "Lỗi xử lý thanh toán",
          description:
            err?.response?.message ||
            "Không thể lưu thông tin thanh toán. Vui lòng liên hệ hỗ trợ.",
        });
      }
    };

    if (vnp_ResponseCode === "00") {
      handleSuccess();
    } else {
      (async () => {
        try {
          const res = await handleCheckPaymentExist(vnp_TxnRef);
          setAppointmentInfo(res?.data?.appointment || null);
        } catch (err) {
          console.error("Lỗi lấy thông tin lịch khám:", err);
        }
      })();
      setStatus(false);
      setMessage(`Giao dịch thất bại. Mã phản hồi: ${vnp_ResponseCode}`);
    }
  }, [location]);

  // ========== Countdown ==========
  const formatCountdown = (seconds) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const fetchLatestAppointment = async () => {
    try {
      const res = await fetchMedicalExaminationById(appointmentInfo._id);
      if (res?.data) {
        setAppointmentInfo(res.data);
      }
    } catch (err) {
      console.error("Lỗi fetch latest appointment:", err);
    }
  };

  useEffect(() => {
    if (!appointmentInfo?.paymentDeadline) return;

    const deadline = dayjs(appointmentInfo.paymentDeadline);

    const timer = setInterval(async () => {
      const diffSec = deadline.diff(dayjs(), "second");

      if (diffSec <= 0) {
        clearInterval(timer);
        setCountdown("00:00:00");

        if (!notifiedcancelled) {
          await fetchLatestAppointment();
          setNotifiedcancelled(true);
        }
        return;
      }

      setCountdown(formatCountdown(diffSec));
    }, 1000);

    return () => clearInterval(timer);
  }, [appointmentInfo?._id]);

  // ========== Watch status change ==========
  useEffect(() => {
    if (appointmentInfo?.status === "cancelled") {
      setStatus(false);
    }
  }, [appointmentInfo?.status]);

  // ========== Helpers ==========
  const formatCurrency = (value) => {
    if (value == null) return "0 VNĐ";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <>
      <Header />
      <div style={{ marginTop: "60px", marginBottom: "40px" }}>
        {status === null ? (
          <Spin tip="Đang xử lý..." size="large" />
        ) : (
          <Card
            className="notification-box"
            style={{
              maxWidth: 600,
              margin: "0 auto",
              textAlign: "center",
              borderColor: status ? "#52c41a" : "#ff4d4f",
            }}
          >
            {status ? (
              <>
                <FaCheckCircle size={60} className="icon success" />
                <h2 className="heading success">Thanh toán thành công!</h2>
                <p className="message">{message}</p>
              </>
            ) : (
              <>
                <FaTimesCircle size={60} className="icon failure" />
                <h2 className="heading failure">Thanh toán thất bại!</h2>
                <p className="message">{message}</p>
              </>
            )}
            <div className="button-container" style={{ marginTop: 16 }}>
              <Button type="primary" onClick={() => navigate("/")}>
                Về trang chủ
              </Button>
              <Button
                onClick={() => navigate("/user/dashboard/medical-history")}
              >
                Tới trang quản lý lịch khám
              </Button>
            </div>
          </Card>
        )}

        {/* CARD HỦY ƯU TIÊN HIỂN THỊ */}
        {appointmentInfo?.status === "cancelled" && (
          <Card
            style={{
              maxWidth: 500,
              margin: "20px auto",
              borderRadius: 12,
              textAlign: "center",
              border: "1px solid #ff4d4f",
            }}
          >
            <h4 style={{ color: "red", fontWeight: "bold" }}>
              Phiếu khám đã bị hủy do quá thời gian thanh toán
            </h4>
          </Card>
        )}

        {/* CARD THANH TOÁN THÀNH CÔNG */}
        {appointmentInfo && status && (
          <Card
            title="THÔNG TIN ĐẶT LỊCH KHÁM"
            style={{
              maxWidth: 800,
              margin: "30px auto",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <Row gutter={24}>
              <Col xs={24} md={16}>
                <Descriptions column={1} bordered size="middle">
                  {appointmentInfo.queueNumber && (
                    <Descriptions.Item label="Số thứ tự">
                      {appointmentInfo.queueNumber}
                    </Descriptions.Item>
                  )}
                  <Descriptions.Item label="Bác sĩ">
                    {appointmentInfo.doctorName}
                  </Descriptions.Item>
                  <Descriptions.Item label="Khoa">
                    {appointmentInfo.department}
                  </Descriptions.Item>
                  <Descriptions.Item label="Chức vụ">
                    {appointmentInfo.position}
                  </Descriptions.Item>
                  <Descriptions.Item label="Ngày khám">
                    {dayjs(appointmentInfo.appointmentDate).format(
                      "DD/MM/YYYY"
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Khung giờ">
                    {appointmentInfo.appointmentTime}
                  </Descriptions.Item>
                  <Descriptions.Item label="Hình thức khám">
                    {appointmentInfo.consultationType}
                  </Descriptions.Item>
                  <Descriptions.Item label="Vị trí khám">
                    {appointmentInfo.location}
                  </Descriptions.Item>
                  <Descriptions.Item label="Giá khám">
                    {formatCurrency(appointmentInfo.discountedPrice)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Đã thanh toán">
                    {formatCurrency(appointmentInfo.amount)}
                  </Descriptions.Item>
                  <Descriptions.Item label="Số tiền còn lại cần thanh toán">
                    {formatCurrency(
                      appointmentInfo.discountedPrice - appointmentInfo.amount
                    )}
                  </Descriptions.Item>
                </Descriptions>
              </Col>

              <Col xs={24} md={8} style={{ textAlign: "center" }}>
                <h4>Mã QR Check-in</h4>
                <QRCode
                  value={utf8ToBase64(
                    JSON.stringify({
                      maLichKham: appointmentInfo.maLichKham || "",
                      patient: appointmentInfo.patientName || "",
                      department: appointmentInfo.department || "",
                      doctor: appointmentInfo.doctorName,
                      date: dayjs(appointmentInfo.appointmentDate).format(
                        "DD/MM/YYYY"
                      ),
                      time: appointmentInfo.appointmentTime,
                      location: appointmentInfo.location || "",
                      queueNumber: appointmentInfo.queueNumber || "",
                    })
                  )}
                  size={180}
                />
                <p style={{ marginTop: 10, fontSize: 12, color: "#888" }}>
                  Quét mã tại quầy để xác nhận
                </p>
              </Col>
            </Row>
          </Card>
        )}

        {/* CARD THANH TOÁN THẤT BẠI + COUNTDOWN */}
        {!status &&
          appointmentInfo &&
          appointmentInfo.status !== "cancelled" && (
            <Card
              title={
                <span
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#1890ff",
                  }}
                >
                  THÔNG TIN THANH TOÁN
                </span>
              }
              style={{
                maxWidth: 800,
                margin: "30px auto",
                borderRadius: 12,
                boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
                padding: "20px 24px",
                textAlign: "center",
              }}
            >
              <h3 style={{ marginBottom: 8, fontWeight: 500 }}>
                Thời gian thanh toán còn lại
              </h3>
              <h2
                style={{
                  color: "#ff4d4f",
                  fontWeight: "bold",
                  fontSize: "32px",
                  marginBottom: "16px",
                }}
              >
                {countdown}
              </h2>

              <p style={{ fontSize: 16 }}>
                Phiếu khám{" "}
                <b style={{ color: "#333" }}>{appointmentInfo._id}</b>
              </p>

              <p style={{ color: "#fa541c", fontWeight: "bold", fontSize: 16 }}>
                Chưa thanh toán
              </p>

              <p style={{ lineHeight: 1.6, marginTop: 8 }}>
                Quý khách vừa thực hiện thanh toán bằng <b>VNPAY</b> cho Phiếu
                khám: <b>{appointmentInfo._id}</b>, giao dịch thất bại. Khung
                giờ khám dự kiến của bạn là{" "}
                <b>{appointmentInfo.scheduledTimeSlot}</b> ngày{" "}
                <b>
                  {dayjs(appointmentInfo.scheduledDate).format("DD/MM/YYYY")}
                </b>
                . Để giữ được khung giờ khám này, vui lòng hoàn tất thanh toán
                trong thời gian quy định.
              </p>

              <p style={{ fontSize: 13, color: "#888", marginTop: 16 }}>
                Lưu ý: Phiếu khám này <b>không hợp lệ</b>, không được sử dụng.
                Nếu tài khoản bị trừ tiền thì sẽ được hoàn lại. Vui lòng liên hệ{" "}
                <b>19002115</b> để biết thêm thông tin.
              </p>

              <div style={{ marginTop: 20 }}>
                <Button
                  type="primary"
                  style={{ width: "auto" }}
                  onClick={() => {
                    navigate(`/payment/retry/${appointmentInfo._id}`);
                  }}
                >
                  Thanh toán lại
                </Button>
              </div>
            </Card>
          )}
      </div>
    </>
  );
};

export default PaymentNotificationPage;
