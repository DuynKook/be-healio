import {
  Layout,
  Card,
  Statistic,
  Row,
  Col,
  Spin,
  Avatar,
  Input,
  Calendar,
  Button,
  Tabs,
  DatePicker,
  Typography,
} from "antd";
import {
  UserOutlined,
  TeamOutlined,
  ToolOutlined,
  HomeOutlined,
  BellOutlined,
  MessageOutlined,
  PhoneOutlined,
  VideoCameraOutlined,
  EllipsisOutlined,
  EyeOutlined,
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
} from "recharts";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { getListBacSiByKhoa } from "../../../services/user.api";
import {
  fetchMedicalExaminationsByDoctor,
  getDanhSachBenhNhanByKhoa,
} from "../../../services/medicationRecord.api";
import { getDanhSachCaLamViec } from "../../../services/shift.api";
import { fetchDanhSachThietBi } from "../../../services/medicalEquipment.api";
import { fetchDanhSachCoSoVatChat } from "../../../services/facility.api";

const { RangePicker } = DatePicker;
const { Content } = Layout;
const { Text } = Typography;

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

  // Thống kê quản lý khoa
  const [doctorsCount, setDoctorsCount] = useState(0);
  const [patientsCount, setPatientsCount] = useState(0);
  const [devicesCount, setDevicesCount] = useState(0);
  const [facilitiesCount, setFacilitiesCount] = useState(0);
  const [shiftStats, setShiftStats] = useState([]);

  // Data giống dashboard bác sĩ
  const [appointments, setAppointments] = useState([]);
  const [summaryData, setSummaryData] = useState([]);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [appointmentTypeStats, setAppointmentTypeStats] = useState({
    online: 0,
    offline: 0,
  });
  const [revenueData, setRevenueData] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  const [revenueFilter, setRevenueFilter] = useState("month");
  const [customRange, setCustomRange] = useState([]);

  // Fetch dữ liệu trưởng khoa
  const fetchKhoaData = async () => {
    if (!user?.khoa) return;
    setLoading(true);
    try {
      const [resDoctors, resPatients, resDevices, resFacilities, resCaLamViec] =
        await Promise.all([
          getListBacSiByKhoa(user.khoa?.[0]?._id),
          getDanhSachBenhNhanByKhoa(user.khoa?.[0]?._id),
          fetchDanhSachThietBi(),
          fetchDanhSachCoSoVatChat(),
          getDanhSachCaLamViec(),
        ]);

      setDoctorsCount(resDoctors?.data?.length || 0);
      setPatientsCount(resPatients?.data?.length || 0);
      setDevicesCount(resDevices?.data?.length || 0);
      setFacilitiesCount(resFacilities?.data?.length || 0);

      if (resCaLamViec?.data) {
        const grouped = resCaLamViec.data.reduce((acc, item) => {
          acc[item.shiftName] = (acc[item.shiftName] || 0) + 1;
          return acc;
        }, {});
        const arr = Object.keys(grouped).map((k) => ({
          name: k,
          value: grouped[k],
        }));
        setShiftStats(arr);
      }
    } catch (err) {
      console.error("Error fetching khoa data", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch dữ liệu appointments (bác sĩ trong khoa)
  const fetchAppointments = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      if (res?.data) {
        const data = res.data;
        setAppointments(data);

        // Tổng hợp bệnh nhân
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

        const today = dayjs();
        const todayList = data.filter((a) =>
          dayjs(a.scheduledDate).isSame(today, "day")
        );
        setTodayAppointments(todayList);

        // Loại hình khám
        const onlineCount = data.filter(
          (a) => a.consultationType === "online"
        ).length;
        const offlineCount = data.filter(
          (a) => a.consultationType === "offline"
        ).length;
        setAppointmentTypeStats({ online: onlineCount, offline: offlineCount });

        // Doanh thu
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
      }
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

  const appointmentTypeChart = [
    { name: "Trực tuyến", value: appointmentTypeStats.online },
    { name: "Trực tiếp", value: appointmentTypeStats.offline },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* Quản lý khoa */}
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

          {/* Doanh thu */}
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

          {/* Tổng quan bệnh nhân + Hình thức khám + Ca làm việc */}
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
                          key={`cell-${index}`}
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
                          key={`cell-${index}`}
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

          {/* Calendar */}
          <Row gutter={16}>
            <Col xs={24} md={12}>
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
