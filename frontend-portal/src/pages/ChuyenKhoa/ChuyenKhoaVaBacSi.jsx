import React, { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Avatar,
  Radio,
  Button,
  Divider,
  Input,
  notification,
} from "antd";
import {
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  CalendarOutlined,
  ContainerOutlined,
  AppstoreOutlined,
  MedicineBoxOutlined,
} from "@ant-design/icons";
import { AiOutlineDownCircle } from "react-icons/ai";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { registerLocale } from "react-datepicker";
import vi from "date-fns/locale/vi";
registerLocale("vi", vi);
import moment from "moment";
// import {
//   fetchDoctorByDepartment,
//   fetchDepartmentByID,
//   getWorkScheduleByDoctor,
//   fetchPriceByDepartment,
//   fetchPatientProfiles,
// } from "services/patient/patient.services";
import { fetchDoctorByDepartment } from "../../services/user.api";
import { fetchDepartmentByID } from "../../services/medicalSpecialty.api";
import { findPatientProfilesByUserID } from "../../services/patientProfile.api";
import { fetchPriceByDepartment } from "../../services/priceList.api";
import "./ChuyenKhoaBacSi.css";
import { Layout } from "antd";
import SearchComponent from "components/SearchComponent/SearchComponent";
import BreadcrumbCustom from "../../components/Breadcum/BreadcrumbCustom";
import { useSelector } from "react-redux";
import Title from "antd/es/skeleton/Title";
const { Content } = Layout;

const { Meta } = Card;

const HINH_THUC = [
  { value: "offline", label: "Trực tiếp" },
  { value: "online", label: "Trực tuyến" },
];

const ChuyenKhoaVaBacSi = () => {
  const { id } = useParams();
  const [doctors, setDoctors] = useState([]);
  const [expandedData, setExpandedData] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [selectedMap, setSelectedMap] = useState({});
  const [dataSearch, setDataSearch] = useState("");
  const [allDoctors, setAllDoctors] = useState([]);
  const [khoaName, setKhoaName] = useState("");
  const [chuyenkhoa, setChuyenKhoa] = useState("");
  const [priceList, setPriceList] = useState([]);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [pendingBookingInfo, setpendingBookingInfo] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const navigate = useNavigate();

  const isAuthenticated = useSelector(
    (state) => state.account.isUserAuthenticated
  );

  const user = useSelector((state) => state.account.user);

  useEffect(() => {
    if (!id) return;

    fetchDepartmentByID(id)
      .then((res) => {
        setChuyenKhoa(res.data || "Không rõ chuyên khoa");
        setKhoaName(res.data?.name || "Không rõ khoa");
      })
      .catch((err) => {
        console.error("Lỗi khi lấy tên khoa:", err);
        setKhoaName("Không rõ khoa");
      });

    fetchDoctorByDepartment(id)
      .then((res) => {
        const data = res?.data || [];
        setAllDoctors(data);
        setDoctors(data);
      })
      .catch(console.error);

    fetchPriceByDepartment(id)
      .then((res) => {
        const prices = res?.data || [];
        setPriceList(prices);
        console.log("Giá khám:", prices);
      })
      .catch(console.error);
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

  const handleCardClick = (doctorId) => {
    if (expandedId === doctorId) {
      setExpandedId(null);
      return;
    }

    setExpandedId(doctorId);

    getWorkScheduleByDoctor(doctorId)
      .then((res) => {
        const raw = res?.data || [];
        console.log("Lịch làm việc của bác sĩ:", raw);

        // Lọc lịch đúng bác sĩ
        const filteredRaw = raw.filter((s) => s.doctorId === doctorId);

        const today = moment().startOf("day");
        const minDate = today.clone().add(3, "days");

        const hinhThuc = HINH_THUC[0].value;

        const validDates = filteredRaw
          .filter(
            (s) =>
              moment(s.date).isSameOrAfter(minDate, "day") &&
              s.slots?.some(
                (slot) =>
                  slot.examinationType === hinhThuc &&
                  slot.status === "available"
              )
          )
          .map((s) => moment(s.date).startOf("day"));

        let selectedDate = validDates[0] || null;
        let matchedSlots = [];

        if (!selectedDate) {
          // Nếu không có ngày hợp lệ, lấy ngày khám đầu tiên sau 3 ngày (nếu có)
          const fallbackSchedule = filteredRaw.find((s) =>
            moment(s.date).isSameOrAfter(minDate, "day")
          );
          selectedDate = fallbackSchedule
            ? moment(fallbackSchedule.date).startOf("day")
            : null;
        }

        if (selectedDate) {
          const matchedSchedule = filteredRaw.find((s) =>
            moment(s.date).isSame(selectedDate, "day")
          );

          matchedSlots =
            matchedSchedule?.slots?.filter(
              (slot) => slot.examinationType === hinhThuc //&& slot.status === "available"
            ) || [];
        }

        setExpandedData((prev) => ({
          ...prev,
          [doctorId]: {
            selected: {
              date: selectedDate,
              hinhThuc,
              timeSlot: null,
            },
            workSchedules: filteredRaw,
            availableDates: validDates,
            slots: matchedSlots,
          },
        }));
      })
      .catch(console.error);
  };

  const handleDateChange = (doctorId, date) => {
    const momentDate = moment(date);
    const doctorData = expandedData[doctorId];
    const matchedSchedule = doctorData.workSchedules.find((s) =>
      moment(s.date).isSame(momentDate, "day")
    );

    const matchedSlots =
      matchedSchedule?.slots?.filter(
        (slot) =>
          slot.examinationType === doctorData.selected.hinhThuc &&
          slot.status === "available"
      ) || [];

    setExpandedData((prev) => ({
      ...prev,
      [doctorId]: {
        ...prev[doctorId],
        selected: {
          ...prev[doctorId].selected,
          date: momentDate,
          timeSlot: null,
        },
        slots: matchedSlots,
      },
    }));
  };

  const handleHinhThucChange = (doctorId, hinhThuc) => {
    const doctorData = expandedData[doctorId];
    const today = moment().startOf("day");
    const minDate = today.clone().add(3, "days");

    const validDates = doctorData.workSchedules
      .filter(
        (s) =>
          moment(s.date).isSameOrAfter(minDate, "day") &&
          s.slots?.some(
            (slot) => slot.examinationType === hinhThuc //&& slot.status === "available"
          )
      )
      .map((s) => moment(s.date).startOf("day"));

    const currentSelectedDate = doctorData.selected.date;
    let selectedDate = currentSelectedDate;

    // Kiểm tra xem ngày đang chọn có hợp lệ không với hình thức mới
    const matchedScheduleAtCurrent = doctorData.workSchedules.find(
      (s) =>
        moment(s.date).isSame(currentSelectedDate, "day") &&
        s.slots?.some((slot) => slot.examinationType === hinhThuc)
    );

    if (!matchedScheduleAtCurrent) {
      // Nếu ngày hiện tại không còn slot cho hình thức này, fallback
      selectedDate = validDates[0] || null;
    }

    const matchedSchedule = doctorData.workSchedules.find((s) =>
      moment(s.date).isSame(selectedDate, "day")
    );

    const matchedSlots =
      matchedSchedule?.slots?.filter(
        (slot) => slot.examinationType === hinhThuc
      ) || [];

    setExpandedData((prev) => ({
      ...prev,
      [doctorId]: {
        ...prev[doctorId],
        selected: {
          date: selectedDate,
          hinhThuc,
          timeSlot: null,
        },
        availableDates: validDates,
        slots: matchedSlots,
      },
    }));
  };

  const handleBooking = (doctor) => {
    const dataBooking = expandedData[doctor._id];
    const queryString = buildBookingQuery(doctor, dataBooking.selected);

    // Chưa login → lưu query và redirect sau login
    if (!user?._id) {
      localStorage.setItem(
        "redirectBooking",
        `/page-dat-lich-kham?${queryString}`
      );
      setpendingBookingInfo({ doctor, selected: dataBooking.selected });
      handleClickSubmit();
      return;
    }

    // Chưa có hồ sơ → lưu query và redirect sau tạo/cập nhật hồ sơ
    if (!profiles?.length) {
      localStorage.setItem(
        "redirectBooking",
        `/page-dat-lich-kham?${queryString}`
      );
      handleClickSubmitProfile();
      return;
    }

    // Có hồ sơ → chọn hồ sơ
    localStorage.setItem(
      "redirectBooking",
      `/page-dat-lich-kham?${queryString}`
    );
    navigate("/user/dashboard/chon-ho-so");
  };

  const buildBookingQuery = (doctor, selected) => {
    const hinhThuc = selected.hinhThuc;
    const khoaId = id;
    const khoa =
      doctor.departmentId?.find((dep) => String(dep._id) === String(khoaId))
        ?.name || "";

    const matchedPrice = priceList.find(
      (p) =>
        p.examinationType === hinhThuc &&
        String(p.departmentId?._id) === String(khoaId)
    );

    return new URLSearchParams({
      doctorId: doctor._id,
      fullName: doctor.fullName,
      ngayKham: selected.date?.format("YYYY-MM-DD"),
      hinhThuc,
      gioKham: selected.timeSlot,
      giaKham: matchedPrice?.price || 0,
      deptId: khoaId,

      chuyenkhoa: encodeURIComponent(khoa),
    }).toString();
  };

  // Sau khi login + có hồ sơ → tự động booking lại
  useEffect(() => {
    if (user?._id && user?.hasProfile && pendingBookingInfo) {
      proceedToBooking(pendingBookingInfo.doctor, pendingBookingInfo.selected);
      setpendingBookingInfo(null);
    }
  }, [user, pendingBookingInfo]);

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

  const onSearch = (value) => {
    const keyword = value.toLowerCase().trim();
    const filtered = allDoctors.filter((doc) => {
      const name = doc.fullName;
      return name.toLowerCase().includes(keyword);
    });
    setDoctors(filtered);
  };
  return (
    <>
      <div
        className="banner-section"
        style={{
          backgroundImage: `url('/public/assets/images/Banner_2.jpg')`,
        }}
      >
        <Row justify="center" align="middle" className="banner-row">
          <Col xs={24} md={12} className="banner-text">
            <div className="banner-box">
              <h2>ĐẶT KHÁM THEO BÁC SĨ</h2>
              <ul>
                <li>
                  Chủ động chọn bác sĩ tin tưởng, đặt càng sớm, càng dễ có số
                  thứ tự thấp
                </li>
                <li>
                  Đặt khám theo giờ, không cần chờ lấy số, thanh toán online
                  tiện lợi
                </li>
                <li>Được hoàn phí khám nếu hủy phiếu</li>
                <li>Chính sách hoàn tiền khi đặt lịch trên Medpro</li>
              </ul>
            </div>
          </Col>
          <Col xs={0} md={12} className="banner-image">
            <img
              src="/public/assets/images/banner_1-removebg-preview.png"
              alt="Doctors"
            />
          </Col>
        </Row>
      </div>

      <Row style={{ marginTop: "30px" }}></Row>
      <Row justify="center">
        <Col xs={22} sm={20} md={16}>
          <Row>
            <Col xs={22} sm={20} md={16}>
              <BreadcrumbCustom
                items={[
                  {
                    title: "Đặt khám",
                    icon: <MedicineBoxOutlined />,
                  },
                  {
                    title: "Chuyên khoa",
                    icon: <AppstoreOutlined />,
                  },
                  {
                    title: khoaName,
                    icon: <ContainerOutlined />,
                  },
                ]}
              />
            </Col>
          </Row>
        </Col>
      </Row>
      <Divider style={{ margin: "16px 100px" }} />

      <Row justify="center" style={{ marginTop: "20px", marginBottom: "20px" }}>
        <Col xs={22} sm={18} md={12}>
          <SearchComponent
            placeholder="Tìm bác sĩ theo tên"
            onSearch={onSearch}
          />
        </Col>
      </Row>

      <Row justify="center" style={{ marginTop: 50 }}>
        <Col xs={22} sm={20} md={18} lg={19} xl={19}>
          <Card className="chuyenkhoa-card">
            <Title level={4}>Giới thiệu chuyên khoa</Title>
            <div
              className="chuyenkhoa-description-content"
              dangerouslySetInnerHTML={{
                __html: chuyenkhoa.description || "Chưa có mô tả",
              }}
            />
          </Card>
        </Col>
      </Row>

      <Content style={{ padding: "50px 50px 100px 50px", marginTop: 50 }}>
        <div className="grid-container">
          <Row gutter={[16, 16]}>
            {doctors.length === 0 ? (
              <Col span={24} style={{ textAlign: "center", padding: "40px 0" }}>
                <p>Không có bác sĩ nào phù hợp</p>
              </Col>
            ) : (
              doctors.map((doc) => {
                const data = expandedData[doc._id] || {};
                const selected = data.selected || {};
                const slots = data.slots || [];
                const availableDates = data.availableDates || [];

                return (
                  <Col xs={24} sm={24} md={12} key={doc._id}>
                    <Card
                      hoverable
                      onClick={() => handleCardClick(doc._id)}
                      className={expandedId === doc._id ? "expanded" : ""}
                      style={{ maxWidth: 550, margin: "0 auto" }}
                    >
                      <Meta
                        avatar={
                          <Avatar
                            size={64}
                            src={`${
                              import.meta.env.VITE_BACKEND_URL
                            }/public/images/upload/${doc.avatar}`}
                            icon={<UserOutlined />}
                          />
                        }
                        title={doc.fullName}
                        description={`${doc.positionId?.[0]?.name || ""} - ${
                          doc.departmentId?.[0]?.name || ""
                        }`}
                      />
                      <Divider style={{ margin: "16px 0" }} />
                      <div className="info">
                        <p className="icon-text phone">
                          <PhoneOutlined />
                          <span>{doc.phone}</span>
                        </p>
                        <p className="icon-text email">
                          <MailOutlined />
                          <span>{doc.email}</span>
                        </p>
                        <p>
                          <strong>Địa chỉ:</strong>{" "}
                          {doc.address || "Chưa cập nhật"}
                        </p>
                        {/* 
                        <p>
                          <strong>Giới thiệu:</strong>{" "}
                          {doc.description || "Chưa có mô tả"}
                        </p> */}
                        <Divider style={{ margin: "16px 0" }} />
                        <p>
                          <strong>Giá khám:</strong>{" "}
                          {(() => {
                            const hinhThuc =
                              expandedData?.[doc._id]?.selected?.hinhThuc ||
                              "offline";
                            const matchedPrice = priceList?.find(
                              (p) => p.examinationType === hinhThuc
                            );
                            return matchedPrice
                              ? `${matchedPrice.price?.toLocaleString()} VND`
                              : "Chưa có giá";
                          })()}
                        </p>
                      </div>

                      {expandedId !== doc._id && (
                        <div className="select-schedule-icon">
                          <span>Chọn lịch khám</span>
                          <AiOutlineDownCircle size={18} />
                        </div>
                      )}

                      {expandedId === doc._id && (
                        <>
                          <Divider />
                          <div className="schedule-section">
                            <div onClick={(e) => e.stopPropagation()}>
                              <DatePicker
                                selected={selected.date?.toDate()}
                                onChange={(date) =>
                                  handleDateChange(doc._id, date)
                                }
                                dateFormat="dd/MM/yyyy"
                                locale="vi"
                                includeDates={(() => {
                                  const dates = availableDates.map((d) =>
                                    d.toDate?.()
                                  );
                                  const selectedDate =
                                    selected.date?.toDate?.();
                                  if (
                                    selectedDate &&
                                    !dates.some((d) =>
                                      moment(d).isSame(selectedDate, "day")
                                    )
                                  ) {
                                    dates.push(selectedDate);
                                  }
                                  return dates;
                                })()}
                                placeholderText="Chọn ngày khám"
                                className="custom-datepicker"
                                showYearDropdown
                                scrollableMonthYearDropdown
                                showMonthDropdown
                                dropdownMode="select"
                                showPopperArrow={false}
                                customInput={
                                  <Input
                                    prefix={<CalendarOutlined />}
                                    style={{ width: "80%" }}
                                  />
                                }
                              />
                            </div>
                            <div onClick={(e) => e.stopPropagation()}>
                              <Radio.Group
                                className="hinh-thuc-radio"
                                options={HINH_THUC}
                                value={selected.hinhThuc}
                                onChange={(e) =>
                                  handleHinhThucChange(doc._id, e.target.value)
                                }
                                optionType="button"
                                buttonStyle="solid"
                              />
                            </div>
                          </div>
                          <Divider style={{ margin: "16px 0" }} />
                          <div
                            className="times"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {slots.length === 0 ? (
                              <div className="no-slot">
                                <p className="no-slot-text">
                                  Không có khung giờ khám nào
                                </p>
                              </div>
                            ) : (
                              slots.map((slot) => {
                                const timeRange =
                                  slot?.timeSlotId?.timeRange || "Chưa có giờ";
                                const isBooked = slot.status === "booked";
                                const isAvailable = slot.status === "available";
                                const isSelected =
                                  selected.timeSlot === timeRange;

                                return (
                                  <Button
                                    key={slot._id}
                                    className={`time-btn ${
                                      isSelected ? "selected" : ""
                                    }`}
                                    type={isSelected ? "primary" : "default"}
                                    disabled={!isAvailable}
                                    onClick={() =>
                                      setExpandedData((prev) => ({
                                        ...prev,
                                        [doc._id]: {
                                          ...prev[doc._id],
                                          selected: {
                                            ...prev[doc._id].selected,
                                            timeSlot: timeRange,
                                          },
                                        },
                                      }))
                                    }
                                  >
                                    <div className="time-slot-content">
                                      <span>{timeRange}</span>
                                      {isBooked && (
                                        <span className="slot-full-text">
                                          Hết slot
                                        </span>
                                      )}
                                    </div>
                                  </Button>
                                );
                              })
                            )}
                          </div>

                          <Divider style={{ margin: "16px 0" }} />
                          <div onClick={(e) => e.stopPropagation()}>
                            <Button
                              type="primary"
                              disabled={!selected.timeSlot}
                              className="book-btn"
                              loading={loadingSubmit}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBooking(doc);
                              }}
                            >
                              Đặt lịch
                            </Button>
                          </div>
                        </>
                      )}
                    </Card>
                  </Col>
                );
              })
            )}
          </Row>
        </div>
      </Content>
    </>
  );
};

export default ChuyenKhoaVaBacSi;
