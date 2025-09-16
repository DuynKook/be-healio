import {
  Layout,
  Card,
  Statistic,
  Row,
  Col,
  Spin,
  Table,
  Button,
  Tabs,
  DatePicker,
  Typography,
} from "antd";
import {
  EyeOutlined,
  CheckCircleOutlined,
  FileExcelOutlined,
} from "@ant-design/icons";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as ReTooltip,
  ResponsiveContainer,
} from "recharts";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Tooltip,
} from "recharts";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import { fetchAllPhieuXetNghiem } from "../../../services/laboratoryTestRecord.api";
import { fetchAllPhieuChanDoan } from "../../../services/imagingDiagnosticForm.api";
import { fetchAllLichHen } from "../../../services/medicationRecord.api";

const { RangePicker } = DatePicker;
const { Content } = Layout;
const COLORS = ["#1890ff", "#ffc53d", "#73d13d"];

const cardBaseStyle = {
  borderRadius: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  transition: "all 0.3s ease",
  background: "#fff",
};

const DashboardKetoan = () => {
  const user = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);

  const [phieuKham, setPhieuKham] = useState([]);
  const [phieuXetNghiem, setPhieuXetNghiem] = useState([]);
  const [phieuChanDoan, setPhieuChanDoan] = useState([]);

  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenueFilter, setRevenueFilter] = useState("day");
  const [customRange, setCustomRange] = useState([]);
  const [revenueData, setRevenueData] = useState([]);

  const [summaryData, setSummaryData] = useState([]);
  const { Text } = Typography;

  const calculateRevenue = (allForms, filter) => {
    const now = dayjs();
    let filtered = allForms;

    if (filter === "day") {
      filtered = allForms.filter((f) => dayjs(f.createdAt).isSame(now, "day"));
    } else if (filter === "month") {
      filtered = allForms.filter((f) =>
        dayjs(f.createdAt).isSame(now, "month")
      );
    } else if (filter === "year") {
      filtered = allForms.filter((f) => dayjs(f.createdAt).isSame(now, "year"));
    } else if (filter === "custom" && customRange.length === 2) {
      filtered = allForms.filter((f) =>
        dayjs(f.createdAt).isBetween(
          customRange[0],
          customRange[1],
          "day",
          "[]"
        )
      );
    }

    return filtered.reduce((sum, f) => sum + (f.price || 0), 0);
  };

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);

    try {
      const [resKham, resXetNghiem, resChanDoan] = await Promise.all([
        fetchAllLichHen(),
        fetchAllPhieuXetNghiem(),
        fetchAllPhieuChanDoan(),
      ]);

      const kham = resKham?.data || [];
      const xetNghiem = resXetNghiem?.data || [];
      const chanDoan = resChanDoan?.data || [];

      setPhieuKham(kham);
      setPhieuXetNghiem(xetNghiem);
      setPhieuChanDoan(chanDoan);

      const allForms = [...kham, ...xetNghiem, ...chanDoan];

      // Tổng revenue
      setTotalRevenue(calculateRevenue(allForms, revenueFilter));

      // Revenue LineChart
      let groupedData = {};
      allForms.forEach((f) => {
        const dateObj = dayjs(f.createdAt);
        let key =
          revenueFilter === "day"
            ? dateObj.format("HH:mm")
            : revenueFilter === "month"
            ? dateObj.format("DD/MM")
            : revenueFilter === "year"
            ? dateObj.format("MM/YYYY")
            : dateObj.format("DD/MM");

        if (revenueFilter === "custom" && customRange.length === 2) {
          if (!dateObj.isBetween(customRange[0], customRange[1], "day", "[]"))
            return;
        }

        groupedData[key] = (groupedData[key] || 0) + (f.price || 0);
      });

      const chartData = Object.keys(groupedData).map((key) => ({
        date: key,
        doanhthu: groupedData[key],
      }));

      const sortedChartData = chartData.sort(
        (a, b) =>
          dayjs(a.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix() -
          dayjs(b.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix()
      );

      setRevenueData(sortedChartData);

      // Summary PieChart
      setSummaryData([
        { name: "Phiếu khám", value: kham.length },
        { name: "Phiếu xét nghiệm", value: xetNghiem.length },
        { name: "Phiếu chẩn đoán hình ảnh", value: chanDoan.length },
      ]);
    } catch (err) {
      console.error("Error fetching dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, revenueFilter, customRange]);

  const columns = [
    { title: "Mã phiếu", dataIndex: "_id", key: "_id" },
    { title: "Loại phiếu", dataIndex: "type", key: "type" },
    {
      title: "Bệnh nhân",
      dataIndex: ["patientProfileId", "fullName"],
      key: "patient",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (text) => dayjs(text).format("DD/MM/YYYY"),
    },
    {
      title: "Giá trị",
      dataIndex: "price",
      key: "price",
      render: (text) => `${text} VND`,
    },
    {
      title: "Trạng thái thanh toán",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (text) => (
        <Text
          type={["paid", "da_thanh_toan"].includes(text) ? "success" : "danger"}
        >
          {text === "paid" || text === "da_thanh_toan"
            ? "Đã thanh toán"
            : "Chưa thanh toán"}
        </Text>
      ),
    },

    {
      title: "Trạng thái khám",
      dataIndex: "status",
      key: "status",
      render: (text) => {
        const statusMap = {
          pending: { label: "Chờ khám", color: "orange" },
          in_progress: { label: "Đang khám", color: "blue" },
          completed: { label: "Hoàn thành", color: "green" },
          cancelled: { label: "Đã hủy", color: "red" },
        };
        const current = statusMap[text] || { label: text, color: "gray" };
        return <Text type={current.color}>{current.label}</Text>;
      },
    },

    // {
    //   title: "Bác sĩ phụ trách",
    //   dataIndex: ["doctorId", "fullName"],
    //   key: "doctor",
    //   render: (text) => text || "N/A",
    // },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button size="small" icon={<EyeOutlined />} />
          <Button size="small" type="primary" icon={<CheckCircleOutlined />} />
          <Button size="small" icon={<FileExcelOutlined />} />
        </div>
      ),
    },
  ];

  const allFormsWithType = [
    ...phieuKham.map((f) => ({ ...f, type: "Khám bệnh" })),
    ...phieuXetNghiem.map((f) => ({ ...f, type: "Xét nghiệm" })),
    ...phieuChanDoan.map((f) => ({ ...f, type: "Chẩn đoán hình ảnh" })),
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* Top cards */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {[
              {
                title: "Tổng phiếu khám",
                value: phieuKham.length,
                color: "#1890ff",
              },
              {
                title: "Tổng phiếu xét nghiệm",
                value: phieuXetNghiem.length,
                color: "#faad14",
              },
              {
                title: "Tổng phiếu chẩn đoán",
                value: phieuChanDoan.length,
                color: "#52c41a",
              },
              {
                title: "Doanh thu hôm nay",
                value: totalRevenue,
                color: "#eb2f96",
              },
            ].map((card, idx) => (
              <Col xs={24} md={6} key={idx}>
                <Card
                  style={{
                    ...cardBaseStyle,
                    borderLeft: `5px solid ${card.color}`,
                  }}
                  hoverable
                >
                  <Statistic
                    title={card.title}
                    value={card.value}
                    valueStyle={{ color: card.color }}
                  />
                </Card>
              </Col>
            ))}
          </Row>

          {/* Charts */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} md={12}>
              <Card
                title="Tỷ lệ phiếu theo loại"
                style={cardBaseStyle}
                hoverable
              >
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={summaryData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {summaryData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <ReTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                title="Doanh thu theo thời gian"
                style={cardBaseStyle}
                hoverable
              >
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
                    onChange={setCustomRange}
                    style={{ marginBottom: 12 }}
                  />
                )}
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

          {/* Table tất cả phiếu */}
          <Row>
            <Col xs={24}>
              <Card title="Danh sách phiếu" style={cardBaseStyle} hoverable>
                <Table
                  columns={columns}
                  dataSource={allFormsWithType}
                  rowKey={(record) => record._id}
                  pagination={{ pageSize: 10 }}
                />
              </Card>
            </Col>
          </Row>
        </Spin>
      </Content>
    </Layout>
  );
};

export default DashboardKetoan;
