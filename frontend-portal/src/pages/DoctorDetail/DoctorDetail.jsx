""; // DoctorDetail.tsx (rút gọn & gộp 2 card thành 1 - trình bày theo chiều dọc)

import React, { useEffect, useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Col,
  Row,
  Radio,
  Input,
  Typography,
  Divider,
  Select,
  notification,
} from "antd";
import {
  CalendarOutlined,
  MailOutlined,
  PhoneOutlined,
  SolutionOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useParams, useNavigate } from "react-router-dom";
import moment from "moment";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./DoctorDetail.scss";
// import {
//   getWorkScheduleByDoctor,
//   fetchPriceByDepartment,
//   fetchPatientProfiles,
// } from "services/patient/patient.services";
// import { getUserById } from "services/auth.user/user.auth.services";
import { getUserById } from "../../services/user.api";
import { fetchPriceByDepartment } from "../../services/priceList.api";
import { findPatientProfilesByUserID } from "../../services/patientProfile.api";
import BreadcrumbCustom from "../../components/Breadcum/BreadcrumbCustom";
import { Stethoscope } from "lucide-react";
import { useSelector } from "react-redux";
import LoginPage from "../Login/Login";

const { Title, Text } = Typography;
const { Option } = Select;

const HINH_THUC = [
  { value: "offline", label: "Trực tiếp" },
  { value: "online", label: "Trực tuyến" },
];

const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [workData, setWorkData] = useState({});
  const [price, setPrice] = useState(0);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [pendingBookingInfo, setpendingBookingInfo] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const user = useSelector((state) => state.account.user);

  const fetchAndSetPrice = async (departmentId, hinhThuc) => {
    try {
      const res = await fetchPriceByDepartment(departmentId);
      const matched = res.data.find((p) => p.examinationType === hinhThuc);
      setPrice(matched?.price || 0);
    } catch (err) {
      console.error("Error fetching price:", err);
      setPrice(0);
    }
  };

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await getUserById(id);
        const doctorData = res.data;
        setDoctor(doctorData);

        if (doctorData?.departmentId?.length > 0) {
          const defaultDept = doctorData.departmentId[0];
          setSelectedDepartment(defaultDept._id);
          fetchAndSetPrice(defaultDept._id, HINH_THUC[0].value);
        }
      } catch (err) {
        console.error("Error fetching doctor:", err);
      }
    };

    fetchDoctor();
  }, [id]);

  // Lấy hồ sơ bệnh nhân khi user thay đổi
  useEffect(() => {
    const fetchProfiles = async () => {
      if (!user?._id) return;
      try {
        const res = await findPatientProfilesByUserID(user._id);
        setProfiles(res.data);
      } catch (err) {
        console.error("Error fetching profiles:", err);
      }
    };
    fetchProfiles();
  }, [user]);

  // Khi load doctor → lấy lịch làm việc
  useEffect(() => {
    if (!doctor?._id) return;

    getWorkScheduleByDoctor(doctor._id).then((res) => {
      const data = res.data.filter((s) =>
        moment(s.date).isSameOrAfter(moment().add(3, "days"), "day")
      );

      // Lấy tất cả ngày có lịch (bất kể hình thức)
      const allDates = data.map((s) => moment(s.date).startOf("day"));

      // Ngày đầu tiên
      const selectedDate = allDates[0] || null;

      // Mặc định hình thức: offline
      const defaultHinhThuc = HINH_THUC[0].value;

      // Lọc slot theo ngày + hình thức
      const matchedSchedule = data.find((s) =>
        moment(s.date).isSame(selectedDate, "day")
      );

      const slots =
        matchedSchedule?.slots?.filter(
          (slot) => slot.examinationType === defaultHinhThuc
        ) || [];

      setWorkData({
        selected: {
          date: selectedDate,
          hinhThuc: defaultHinhThuc,
          timeSlot: null,
        },
        workSchedules: data,
        availableDates: allDates, // tất cả ngày
        slots,
      });
    });
  }, [doctor]);

  // Khi chọn ngày
  const handleDateChange = (date) => {
    const momentDate = moment(date);

    const schedule = workData.workSchedules.find((s) =>
      moment(s.date).isSame(momentDate, "day")
    );

    const slots =
      schedule?.slots?.filter(
        (s) => s.examinationType === workData.selected.hinhThuc
      ) || [];

    setWorkData((prev) => ({
      ...prev,
      selected: { ...prev.selected, date: momentDate, timeSlot: null },
      slots,
    }));
  };

  // Khi đổi hình thức khám
  const handleHinhThucChange = (val) => {
    const schedule = workData.workSchedules.find((s) =>
      moment(s.date).isSame(workData.selected.date, "day")
    );

    const slots =
      schedule?.slots?.filter((s) => s.examinationType === val) || [];

    setWorkData((prev) => ({
      ...prev,
      selected: { ...prev.selected, hinhThuc: val, timeSlot: null },
      slots,
    }));

    // Cập nhật giá khám theo hình thức mới
    if (selectedDepartment) {
      fetchAndSetPrice(selectedDepartment, val);
    }
  };

  const handleDepartmentChange = async (deptId) => {
    setSelectedDepartment(deptId);
    fetchAndSetPrice(
      deptId,
      workData?.selected?.hinhThuc || HINH_THUC[0].value
    );
  };

  const handleBooking = (doctor) => {
    if (!workData?.selected)
      return message.error("Chưa chọn lịch khám hợp lệ!");

    const queryString = buildBookingQuery(doctor, workData.selected);

    // Chưa login → lưu query & chuyển login
    if (!user?._id) {
      localStorage.setItem(
        "redirectBooking",
        `/page-dat-lich-kham?${queryString}`
      );
      setpendingBookingInfo({ doctor, selected: workData.selected });
      navigate("/login");
      return;
    }

    // Đã login nhưng chưa có hồ sơ → lưu query & chuyển tạo hồ sơ
    if (!profiles?.length) {
      localStorage.setItem(
        "redirectBooking",
        `/page-dat-lich-kham?${queryString}`
      );
      navigate("/user/dashboard/tao-ho-so");
      return;
    }

    // Đã login & có hồ sơ → chuyển chọn hồ sơ
    localStorage.setItem(
      "redirectBooking",
      `/page-dat-lich-kham?${queryString}`
    );
    navigate("/user/dashboard/chon-ho-so");
  };

  const buildBookingQuery = (doctor, selected) => {
    const hinhThuc = selected.hinhThuc;
    const khoaId = selectedDepartment;
    const khoa =
      doctor.departmentId?.find((dep) => String(dep._id) === String(khoaId))
        ?.name || "";

    return new URLSearchParams({
      doctorId: doctor._id,
      fullName: doctor.fullName,
      ngayKham: selected.date?.format("YYYY-MM-DD"),
      hinhThuc,
      gioKham: selected.timeSlot,
      giaKham: price || 0,
      deptId: khoaId,
      chuyenkhoa: khoa,
    }).toString();
  };

  /** Notification cảnh báo login */
  const handleClickSubmit = () => {
    notification.warning({
      message: "Cảnh báo",
      description: notificationContentLogin(),
    });
  };

  /** Notification cảnh báo cập nhật hồ sơ */
  const handleClickSubmitProfile = () => {
    notification.warning({
      message: "Cảnh báo",
      description: notificationContentProfile(),
    });
  };

  const notificationContentLogin = () => (
    <div>
      <span>Vui lòng đăng nhập trước khi đặt lịch!</span>
      <Button type="link" onClick={() => navigate("/login")}>
        Tiến hành đăng nhập
      </Button>
    </div>
  );

  const notificationContentProfile = () => (
    <div>
      <span>Vui lòng cập nhật hồ sơ trước khi đặt lịch!</span>
      <Button type="link" onClick={() => navigate("/user/dashboard/tao-ho-so")}>
        Tiến hành cập nhật
      </Button>
    </div>
  );

  if (!doctor) return null;

  const {
    fullName,
    email,
    phone,
    address,
    avatar,
    description,
    departmentId,
    positionId,
  } = doctor;

  const { selected = {}, slots = [], availableDates = [] } = workData;
  return (
    <>
      <Row justify="center" style={{ marginTop: 25 }}>
        <Col xs={22} sm={20} md={16}>
          <BreadcrumbCustom
            items={[
              { title: "Chi tiết bác sĩ", icon: <SolutionOutlined /> },
              { title: `Bác sĩ ${fullName}`, icon: <Stethoscope /> },
            ]}
          />
        </Col>
      </Row>

      <Divider style={{ margin: "16px 100px" }} />

      <Row justify="center" className="doctor-detail">
        {/* Card LEFT: Thông tin + đặt lịch */}
        <Col xs={24} md={12}>
          <Card className="doctor-card-info">
            {/* Header: Avatar + tên + chức danh */}
            <div className="doctor-header">
              <Avatar
                size={100}
                src={`${
                  import.meta.env.VITE_BACKEND_URL
                }/public/images/upload/${avatar}`}
                icon={<UserOutlined />}
              />
              <div>
                <Title level={3} className="doctor-name">
                  {fullName}
                </Title>
                <Text type="secondary">
                  {positionId?.[0]?.name || ""} -{" "}
                  {departmentId?.[0]?.name || ""}
                </Text>
              </div>
            </div>

            <Divider />

            {/* Thông tin liên hệ */}
            <div className="info-group">
              <p>
                <MailOutlined /> {email || "Chưa cập nhật"}
              </p>
              <p>
                <PhoneOutlined /> {phone || "Chưa cập nhật"}
              </p>
              <p>
                <strong>Địa chỉ:</strong> {address || "Chưa cập nhật"}
              </p>
              <p>
                <strong>Giá khám:</strong>{" "}
                {price ? `${price.toLocaleString()} đ` : "Chưa có thông tin"}
              </p>
            </div>

            <Divider />

            {/* Form đặt lịch */}
            <div className="schedule-group">
              <Row gutter={[16, 16]}>
                <Col xs={24} md={8}>
                  <Text strong>Chuyên khoa</Text>
                  <Select
                    value={selectedDepartment}
                    onChange={handleDepartmentChange}
                    style={{ width: "100%" }}
                  >
                    {departmentId?.map((dept) => (
                      <Option key={dept._id} value={dept._id}>
                        {dept.name}
                      </Option>
                    ))}
                  </Select>
                </Col>
                <Col xs={24} md={8}>
                  <Text strong>Ngày khám</Text>
                  <DatePicker
                    selected={selected?.date?.toDate()}
                    onChange={handleDateChange}
                    dateFormat="dd/MM/yyyy"
                    includeDates={availableDates?.map((d) => d.toDate())}
                    placeholderText="Chọn ngày"
                    className="custom-datepicker"
                    customInput={
                      <Input
                        prefix={<CalendarOutlined />}
                        style={{ width: "100%" }}
                      />
                    }
                  />
                </Col>

                <Col xs={24} md={8}>
                  <Text strong>Hình thức</Text>
                  <Radio.Group
                    options={HINH_THUC}
                    value={selected?.hinhThuc}
                    onChange={(e) => handleHinhThucChange(e.target.value)}
                    optionType="button"
                    buttonStyle="solid"
                    style={{ width: "100%" }}
                  />
                </Col>
              </Row>

              <Divider />

              {/* Slots */}
              <div className="slots-grid">
                {slots.length === 0 ? (
                  <Text type="danger">Không có khung giờ khám nào</Text>
                ) : (
                  <Row gutter={[8, 8]}>
                    {slots.map((slot) => (
                      <Col key={slot._id} xs={8}>
                        <Button
                          block
                          className={`slot-button
                      ${
                        selected?.timeSlot === slot.timeSlotId.timeRange
                          ? "selected"
                          : ""
                      }
                      ${slot.status === "booked" ? "booked" : ""}`}
                          disabled={slot.status === "booked"}
                          onClick={() =>
                            setWorkData((prev) => ({
                              ...prev,
                              selected: {
                                ...prev.selected,
                                timeSlot: slot.timeSlotId.timeRange,
                              },
                            }))
                          }
                        >
                          <div className="time-slot-content">
                            <span>{slot.timeSlotId.timeRange}</span>
                            {slot.status === "booked" && (
                              <span className="slot-full-text">Hết slot</span>
                            )}
                          </div>
                        </Button>
                      </Col>
                    ))}
                  </Row>
                )}
              </div>

              <Divider />

              <div style={{ textAlign: "center" }}>
                <Button
                  type="primary"
                  className="booking-button"
                  loading={loadingSubmit}
                  disabled={!selected?.timeSlot}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBooking(doctor);
                  }}
                >
                  Đặt lịch ngay
                </Button>
              </div>
            </div>
          </Card>
        </Col>

        {/* Card RIGHT: Giới thiệu bác sĩ */}
        <Col xs={24} md={10}>
          <Card className="doctor-card-description">
            <Title level={4}>Giới thiệu bác sĩ</Title>
            <div
              className="doctor-description-content"
              dangerouslySetInnerHTML={{
                __html: description || "Chưa có mô tả",
              }}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default DoctorDetail;
