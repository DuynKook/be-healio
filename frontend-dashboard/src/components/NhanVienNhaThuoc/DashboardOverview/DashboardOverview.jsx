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
import { EyeOutlined, CheckCircleOutlined } from "@ant-design/icons";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
  Tooltip,
} from "recharts";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import {
  getListPrescription,
  getPendingPrescriptions,
} from "services/prescription.api";

const { RangePicker } = DatePicker;
const { Content } = Layout;
const { Text } = Typography;
const COLORS = ["#1890ff", "#faad14", "#f5222d", "#52c41a"];

const cardBaseStyle = {
  borderRadius: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  transition: "all 0.3s ease",
  background: "#fff",
};

const STATUS_LABELS = {
  new: "Mới",
  waiting_for_dispense: "Chờ phát thuốc",
  dispensed: "Đã phát thuốc",
  out_of_stock: "Hết thuốc",
  cancelled: "Đã hủy",
};

const calculatePrescriptionTotal = (prescription) => {
  return (
    prescription.items?.reduce(
      (sum, item) => sum + (item.medication?.price || 0) * (item.quantity || 0),
      0
    ) || 0
  );
};

const DashboardOverview = () => {
  const user = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);

  const [prescriptions, setPrescriptions] = useState([]);
  const [pendingPrescriptions, setpendingPrescriptions] = useState([]);

  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenueFilter, setRevenueFilter] = useState("day");
  const [customRange, setCustomRange] = useState([]);
  const [revenueData, setRevenueData] = useState([]);

  const [summaryData, setSummaryData] = useState([]);
  const [topMedicines, setTopMedicines] = useState([]);

  // Tính tổng doanh thu theo filter
  const calculateRevenue = (list, filter) => {
    const now = dayjs();
    let filtered = list;

    if (filter === "day") {
      filtered = list.filter((f) => dayjs(f.createdAt).isSame(now, "day"));
    } else if (filter === "month") {
      filtered = list.filter((f) => dayjs(f.createdAt).isSame(now, "month"));
    } else if (filter === "year") {
      filtered = list.filter((f) => dayjs(f.createdAt).isSame(now, "year"));
    } else if (filter === "custom" && customRange.length === 2) {
      filtered = list.filter((f) =>
        dayjs(f.createdAt).isBetween(
          customRange[0],
          customRange[1],
          "day",
          "[]"
        )
      );
    }

    return filtered.reduce((sum, f) => sum + calculatePrescriptionTotal(f), 0);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAll, respending] = await Promise.all([
        getListPrescription(),
        getPendingPrescriptions(),
      ]);

      console.log(resAll, respending);

      const allPres = resAll?.data || [];
      const pending = respending?.data || [];

      setPrescriptions(allPres);
      setpendingPrescriptions(pending);

      // Doanh thu tổng
      setTotalRevenue(calculateRevenue(allPres, revenueFilter));

      // Doanh thu LineChart
      let groupedData = {};
      allPres.forEach((f) => {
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

        groupedData[key] =
          (groupedData[key] || 0) + calculatePrescriptionTotal(f);
      });

      const chartData = Object.keys(groupedData).map((key) => ({
        date: key,
        doanhthu: groupedData[key],
      }));

      setRevenueData(
        chartData.sort(
          (a, b) =>
            dayjs(a.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix() -
            dayjs(b.date, ["HH:mm", "DD/MM", "MM/YYYY"]).unix()
        )
      );

      // Tỷ lệ đơn thuốc theo trạng thái
      const statusCounts = allPres.reduce((acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      }, {});
      setSummaryData(
        Object.keys(statusCounts).map((key) => ({
          name: STATUS_LABELS[key] || key,
          value: statusCounts[key],
        }))
      );

      // Top thuốc bán chạy theo quantity
      const medicineCounts = {};
      allPres.forEach((pres) => {
        pres.items?.forEach((item) => {
          const medName = item.medication?.name || "Không rõ";
          medicineCounts[medName] =
            (medicineCounts[medName] || 0) + (item.quantity || 0);
        });
      });

      const top = Object.entries(medicineCounts)
        .map(([name, qty]) => ({ name, qty }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5);

      setTopMedicines(top);
    } catch (err) {
      console.error("Error fetching pharmacy dashboard", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, revenueFilter, customRange]);

  const columns = [
    { title: "Mã đơn", dataIndex: "_id", key: "_id" },
    {
      title: "Bệnh nhân",
      render: (_, record) =>
        record.medicalExamination?.patientProfileId?.fullName ||
        "N/A",
    },

    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (text) => dayjs(text).format("DD/MM/YYYY"),
    },
    {
      title: "Giá trị",
      key: "totalPrice",
      render: (_, record) => `${calculatePrescriptionTotal(record)} VND`,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (text) => {
        const label = STATUS_LABELS[text] || text;
        let color = "default";

        switch (text) {
          case "dispensed":
            color = "green";
            break;
          case "waiting_for_dispense":
            color = "orange";
            break;
          case "cancelled":
            color = "red";
            break;
          case "out_of_stock":
            color = "volcano";
            break;
          default:
            color = "gray";
        }

        return <Text type={color}>{label}</Text>;
      },
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button size="small" icon={<EyeOutlined />} />
          <Button size="small" type="primary" icon={<CheckCircleOutlined />} />
        </div>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f7fb" }}>
      <Content style={{ padding: 24 }}>
        <Spin spinning={loading}>
          {/* Top cards */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            {[
              {
                title: "Tổng đơn thuốc",
                value: prescriptions.length,
                color: "#1890ff",
              },
              {
                title: "Đơn chờ phát",
                value: pendingPrescriptions.length,
                color: "#faad14",
              },
              {
                title: "Doanh thu hôm nay",
                value: calculateRevenue(prescriptions, "day"),
                color: "#52c41a",
              },
              {
                title: "Doanh thu tháng",
                value: calculateRevenue(prescriptions, "month"),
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
            <Col xs={24} md={8}>
              <Card title="Tỷ lệ đơn thuốc" style={cardBaseStyle} hoverable>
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
            <Col xs={24} md={8}>
              <Card title="Top thuốc bán chạy" style={cardBaseStyle} hoverable>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={topMedicines}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="qty" fill="#1890ff" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} md={8}>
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
                <ResponsiveContainer width="100%" height={180}>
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

          {/* Table danh sách đơn thuốc */}
          <Row>
            <Col xs={24}>
              <Card title="Danh sách đơn thuốc" style={cardBaseStyle} hoverable>
                <Table
                  columns={columns}
                  dataSource={prescriptions}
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

export default DashboardOverview;
