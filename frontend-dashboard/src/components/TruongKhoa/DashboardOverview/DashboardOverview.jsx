import {
  Layout,
  Card,
  Statistic,
  Row,
  Col,
  Spin,
  Calendar,
  Tabs,
  DatePicker,
  Typography,
  Table,
} from "antd";
import {
  UserOutlined,
  TeamOutlined,
  ToolOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from "recharts";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { getListBacSiByKhoa } from "services/user.api";
import {
  getDanhSachBenhNhanByKhoa,
  fetchAllLichHen,
} from "../../../services/medicationRecord.api";
import { fetchDanhSachThietBi } from "services/medicalEquipment.api";
import { fetchDanhSachCoSoVatChat } from "services/facility.api";
import { fetchWorkScheduleByDoctor } from "../../../services/workSchedule.api";

const { RangePicker } = DatePicker;
const { Content } = Layout;

const COLORS = ["#1890ff", "#ffc53d", "#73d13d", "#ff4d4f"];

const cardBaseStyle = {
  borderRadius: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  transition: "all 0.3s ease",
  background: "#fff",
};

const DashboardOverview = () => {
  const user = useSelector((state) => state.account.user);

  const [loading, setLoading] = useState(false);

  // --- State quản lý khoa ---
  const [doctorsCount, setDoctorsCount] = useState(0);
  const [patientsCount, setPatientsCount] = useState(0);
  const [devicesCount, setDevicesCount] = useState(0);
  const [facilitiesCount, setFacilitiesCount] = useState(0);
  const [shiftStats, setShiftStats] = useState([]);

  // --- State thống kê bác sĩ ---
  const [appointments, setAppointments] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [appointmentTypeStats, setAppointmentTypeStats] = useState({
    online: 0,
    offline: 0,
  });
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenueByTypeData, setRevenueByTypeData] = useState([]);

  const [revenueFilter, setRevenueFilter] = useState("month");
  const [customRange, setCustomRange] = useState([]);

  const [appointmentsByDoctor, setAppointmentsByDoctor] = useState([]);
  const [appointmentsByDepartment, setAppointmentsByDepartment] = useState([]);
  const [cancellationsStats, setCancellationsStats] = useState([]);
  const [dailyAppointmentsStats, setDailyAppointmentsStats] = useState([]);

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [filteredUpcoming, setFilteredUpcoming] = useState([]);

  const [doctors, setDoctors] = useState([]);
  const [allSchedules, setAllSchedules] = useState([]);

  const fetchKhoaData = async () => {
    if (!user?.khoa) return;
    setLoading(true);
    try {
      const [resDoctors, resPatients, resDevices, resFacilities] =
        await Promise.all([
          getListBacSiByKhoa(user.khoa?._id),
          getDanhSachBenhNhanByKhoa(user.khoa?._id),
          fetchDanhSachThietBi(),
          fetchDanhSachCoSoVatChat(),
        ]);

      setDoctorsCount(resDoctors?.data?.length || 0);
      setPatientsCount(resPatients?.data?.length || 0);
      setDevicesCount(resDevices?.data?.length || 0);
      setFacilitiesCount(resFacilities?.data?.length || 0);
      setDoctors(resDoctors?.data || []);
      setAllSchedules(allSchedules);

      // --- Lấy toàn bộ workSchedule của tất cả bác sĩ trong khoa ---
      let allSchedules = [];
      if (resDoctors?.data?.length) {
        const schedulePromises = resDoctors.data.map((doc) =>
          fetchWorkScheduleByDoctor(doc._id)
        );
        console.log("schedulePromises", schedulePromises);
        const schedulesRes = await Promise.all(schedulePromises);
        allSchedules = schedulesRes.flatMap((res) => res.data || []);
      }

      // --- Gom nhóm theo shift ---
      const grouped = {};
      allSchedules.forEach((ws) => {
        const shiftName = ws.shiftId?.name || "Chưa đặt";
        grouped[shiftName] = (grouped[shiftName] || 0) + 1;
      });

      const arr = Object.keys(grouped).map((k) => ({
        name: k,
        value: grouped[k],
      }));
      setShiftStats(arr);
    } catch (err) {
      console.error("Error fetching khoa data", err);
    } finally {
      setLoading(false);
    }
  };
  // --- Fetch dữ liệu lịch hẹn ---
  const fetchAppointments = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await fetchAllLichHen(user._id);
      if (!res?.data) return;
      const data = res.data;
      setAppointments(data);

      // --- Tổng hợp bệnh nhân ---
      const patientMap = {};
      data.forEach((appt) => {
        const pid = appt.patientProfileId?._id;
        if (!pid) return;
        if (
          !patientMap[pid] ||
          dayjs(appt.createdAt).isBefore(patientMap[pid])
        ) {
          patientMap[pid] = appt.createdAt;
        }
      });
      const now = dayjs();
      const newPatients = Object.values(patientMap).filter((date) =>
        dayjs(date).isSame(now, "month")
      ).length;
      const totalPatients = Object.keys(patientMap).length;
      const oldPatients = totalPatients - newPatients;

      setSummaryData([
        { name: "Bệnh nhân mới", value: newPatients },
        { name: "Bệnh nhân cũ", value: oldPatients },
        { name: "Tổng số bệnh nhân", value: totalPatients },
      ]);

      // --- Hẹn hôm nay ---
      const today = dayjs();
      setTodayAppointments(
        data.filter((a) => dayjs(a.scheduledDate).isSame(today, "day"))
      );

      // --- Loại hình khám ---
      const onlineCount = data.filter(
        (a) => a.consultationType === "online"
      ).length;
      const offlineCount = data.filter(
        (a) => a.consultationType === "offline"
      ).length;
      setAppointmentTypeStats({ online: onlineCount, offline: offlineCount });

      // --- Doanh thu ---
      const groupedData = {};
      data.forEach((a) => {
        const dateObj = dayjs(a.scheduledDate);
        let key =
          revenueFilter === "day"
            ? dateObj.format("HH:mm")
            : revenueFilter === "month"
            ? dateObj.format("DD/MM")
            : revenueFilter === "year"
            ? dateObj.format("MM/YYYY")
            : dateObj.format("DD/MM");

        if (
          revenueFilter === "custom" &&
          customRange.length === 2 &&
          !dateObj.isBetween(customRange[0], customRange[1], "day", "[]")
        ) {
          return;
        }
        groupedData[key] = (groupedData[key] || 0) + (a.price || 0);
      });
      const chartData = Object.keys(groupedData).map((key) => ({
        date: key,
        doanhthu: groupedData[key],
      }));
      setRevenueData(chartData);
      setTotalRevenue(chartData.reduce((sum, d) => sum + d.doanhthu, 0));

      const revenueByType = {};
      data.forEach((a) => {
        const type = a.consultationType || "offline";
        revenueByType[type] = (revenueByType[type] || 0) + (a.price || 0);
      });
      setRevenueByTypeData(
        Object.keys(revenueByType).map((key) => ({
          type: key === "online" ? "Trực tuyến" : "Trực tiếp",
          value: revenueByType[key],
        }))
      );

      const doctorMap = {};
      const departmentMap = {};
      const cancelMap = { Hủy: 0, "Không đến": 0, "Trễ hẹn": 0 };
      const dailyMap = {};

      data.forEach((a) => {
        // theo bác sĩ
        const name = a.doctorId?.fullName || "Chưa có";
        doctorMap[name] = (doctorMap[name] || 0) + 1;

        // theo chuyên khoa
        const dept = a.departmentId?.name || "Chưa có";
        departmentMap[dept] = (departmentMap[dept] || 0) + 1;

        // hủy/ko đến/trễ
        if (a.status === "cancel") cancelMap["Hủy"]++;
        else if (a.status === "no-show") cancelMap["Không đến"]++;
        else if (a.status === "late") cancelMap["Trễ hẹn"]++;

        // theo ngày
        const day = dayjs(a.scheduledDate).format("DD/MM");
        dailyMap[day] = (dailyMap[day] || 0) + 1;
      });

      setAppointmentsByDoctor(
        Object.keys(doctorMap).map((key) => ({
          name: key,
          value: doctorMap[key],
        }))
      );
      setAppointmentsByDepartment(
        Object.keys(departmentMap).map((key) => ({
          name: key,
          value: departmentMap[key],
        }))
      );
      setCancellationsStats(
        Object.keys(cancelMap).map((key) => ({
          name: key,
          value: cancelMap[key],
        }))
      );
      setDailyAppointmentsStats(
        Object.keys(dailyMap).map((key) => ({
          date: key,
          value: dailyMap[key],
        }))
      );
    } catch (err) {
      console.error("Error fetching appointments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKhoaData();
    fetchAppointments();
  }, [user, revenueFilter, customRange]);

  useEffect(() => {
    if (!appointments.length) return;
    setFilteredUpcoming(
      appointments.filter(
        (a) =>
          a.status === "pending" &&
          dayjs(a.scheduledDate).isSame(selectedDate, "day")
      )
    );
  }, [appointments, selectedDate]);

  const appointmentTypeChart = [
    { name: "Trực tuyến", value: appointmentTypeStats.online },
    { name: "Trực tiếp", value: appointmentTypeStats.offline },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* 1. Header tóm tắt khoa */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={6}>
              <Card style={cardBaseStyle} hoverable>
                <Statistic
                  title="Số bác sĩ trong khoa"
                  value={doctorsCount}
                  valueStyle={{ color: "#1890ff" }}
                  prefix={<TeamOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card style={cardBaseStyle} hoverable>
                <Statistic
                  title="Tổng số bệnh nhân"
                  value={patientsCount}
                  valueStyle={{ color: "#52c41a" }}
                  prefix={<UserOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card style={cardBaseStyle} hoverable>
                <Statistic
                  title="Trang thiết bị"
                  value={devicesCount}
                  valueStyle={{ color: "#fa8c16" }}
                  prefix={<ToolOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={6}>
              <Card style={cardBaseStyle} hoverable>
                <Statistic
                  title="Cơ sở vật chất"
                  value={facilitiesCount}
                  valueStyle={{ color: "#eb2f96" }}
                  prefix={<HomeOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* 6. Lịch hẹn & Bệnh nhân hôm nay */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {/* Lịch hẹn sắp tới */}
            <Col xs={24} md={12}>
              <Card
                title="Lịch hẹn sắp tới trong khoa"
                style={cardBaseStyle}
                hoverable
              >
                {filteredUpcoming.length > 0 ? (
                  filteredUpcoming.map((appt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: 8,
                        borderBottom: "1px solid #f0f0f0",
                      }}
                    >
                      <div>
                        <strong>{appt.patientProfileId?.fullName}</strong>
                        <p>
                          {dayjs(appt.scheduledDate).format("HH:mm")} -{" "}
                          {appt.consultationType}
                        </p>
                      </div>
                      <div>{appt.reasonForVisit || "Khám bệnh"}</div>
                    </div>
                  ))
                ) : (
                  <p>Không có lịch hẹn nào</p>
                )}
              </Card>
            </Col>

            {/* Danh sách bệnh nhân hôm nay */}
            <Col xs={24} md={12}>
              <Card
                title="Danh sách bệnh nhân hôm nay"
                style={cardBaseStyle}
                hoverable
              >
                {todayAppointments.length > 0 ? (
                  todayAppointments.map((appt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: 8,
                        borderBottom: "1px solid #f0f0f0",
                      }}
                    >
                      <UserOutlined style={{ fontSize: 24, marginRight: 10 }} />
                      <div>
                        <strong>{appt.patientProfileId?.fullName}</strong>
                        <p>{appt.reasonForVisit || "Khám bệnh"}</p>
                      </div>
                      <span style={{ marginLeft: "auto" }}>
                        {appt.scheduledTimeSlot ||
                          dayjs(appt.scheduledDate).format("HH:mm")}
                      </span>
                    </div>
                  ))
                ) : (
                  <p>Không có bệnh nhân nào</p>
                )}
              </Card>
            </Col>
          </Row>

          {/* 3. Thống kê tổng quan bệnh nhân & ca làm việc */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={8}>
              <Card title="Tổng quan bệnh nhân" style={cardBaseStyle} hoverable>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={summaryData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {summaryData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card title="Hình thức khám bệnh" style={cardBaseStyle} hoverable>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={appointmentTypeChart}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      <Cell fill="#1890ff" />
                      <Cell fill="#ffc53d" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card title="Phân bổ ca làm việc" style={cardBaseStyle} hoverable>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={shiftStats}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {shiftStats.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={12}>
              <Card
                title="Số lượt khám theo bác sĩ"
                style={cardBaseStyle}
                hoverable
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={appointmentsByDoctor}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#73d13d" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                title="Số lượt khám theo chuyên khoa"
                style={cardBaseStyle}
                hoverable
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={appointmentsByDepartment}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#ffc53d" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={12} style={{ marginTop: 24 }}>
              <Card
                title="Số hủy / không đến / trễ hẹn"
                style={cardBaseStyle}
                hoverable
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={cancellationsStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#ff4d4f" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={12} style={{ marginTop: 24 }}>
              <Card
                title="Số lượt khám theo ngày"
                style={cardBaseStyle}
                hoverable
              >
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyAppointmentsStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#1890ff"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* 2. Doanh thu khoa */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card style={cardBaseStyle} hoverable>
                <Tabs
                  activeKey={revenueFilter}
                  onChange={(key) => setRevenueFilter(key)}
                  items={[
                    { key: "day", label: "Ngày" },
                    { key: "month", label: "Tháng" },
                    { key: "year", label: "Năm" },
                    { key: "custom", label: "Tùy chỉnh" },
                  ]}
                />
                {revenueFilter === "custom" && (
                  <RangePicker
                    onChange={(values) => setCustomRange(values)}
                    style={{ marginBottom: 12 }}
                  />
                )}
                <Statistic
                  title="DOANH THU KHOA"
                  prefix="VND"
                  value={totalRevenue}
                  precision={2}
                  style={{ marginBottom: 24 }}
                />
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="doanhthu"
                      stroke="#1890ff"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* 4. Doanh thu theo loại khám */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card
                title="Doanh thu theo loại khám"
                style={cardBaseStyle}
                hoverable
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueByTypeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#1890ff" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card
                title="Danh sách bác sĩ trong khoa"
                style={cardBaseStyle}
                hoverable
              >
                <Table
                  rowKey="_id"
                  dataSource={doctors.map((doc) => {
                    // Tính số ca làm việc của bác sĩ này
                    const workCount = allSchedules.filter(
                      (s) => s.doctorId === doc._id
                    ).length;

                    // Tính số lượt khám (appointments)
                    const appointmentCount = appointments.filter(
                      (a) => a.doctorId?._id === doc._id
                    ).length;

                    return {
                      _id: doc._id,
                      fullName: doc.fullName,
                      position: doc.positionId?.name || "Bác sĩ",
                      department: doc.departmentId?.name || "Chưa có",
                      workCount,
                      appointmentCount,
                    };
                  })}
                  columns={[
                    { title: "Họ tên", dataIndex: "fullName", key: "fullName" },
                    {
                      title: "Chức vụ",
                      dataIndex: "position",
                      key: "position",
                    },
                    {
                      title: "Chuyên khoa",
                      dataIndex: "department",
                      key: "department",
                    },
                    {
                      title: "Số ca làm việc",
                      dataIndex: "workCount",
                      key: "workCount",
                    },
                    {
                      title: "Số lượt khám",
                      dataIndex: "appointmentCount",
                      key: "appointmentCount",
                    },
                  ]}
                  pagination={{ pageSize: 5 }}
                />
              </Card>
            </Col>
          </Row>

          {/* 6. Calendar */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={24}>
              <Card title="Lịch khoa" style={cardBaseStyle} hoverable>
                <Calendar fullscreen={false} />
              </Card>
            </Col>
          </Row>
        </Spin>
      </Content>
    </Layout>
  );
};

export default DashboardOverview;
