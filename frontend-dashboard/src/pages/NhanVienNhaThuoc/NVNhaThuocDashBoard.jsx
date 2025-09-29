import { Layout, Menu, Switch } from "antd";
import {
  DashboardOutlined,
  CalendarOutlined,
  FileTextOutlined,
  UserOutlined,
  BarChartOutlined,
  SettingOutlined,
  LogoutOutlined,
  MessageOutlined,
  ScheduleOutlined,
  SolutionOutlined,
  KeyOutlined,
  ProfileOutlined,
  IdcardOutlined,
  MailOutlined,
  ToolOutlined,
  AppstoreOutlined,
  CheckCircleOutlined,
  AppstoreAddOutlined,
  TaobaoCircleOutlined,
  FolderOpenOutlined,
  MedicineBoxOutlined,
} from "@ant-design/icons";
import {
  FaSun,
  FaMoon,
  FaClipboardList,
  FaFilePrescription,
} from "react-icons/fa";

import {
  useNavigate,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";

import { getUserById } from "../../services/user.api";
import { logoutUser } from "../../services/auth.api";
import { doLogoutAction } from "@redux/account/accountSlice";

import DashboardOverview from "components/NhanVienNhaThuoc/DashboardOverview/DashboardOverview";
import ChangePasswordModal from "components/Common/ChangePasswordModal/ChangePasswordModal";
import HeaderDashboard from "components/Layout/Header/Header.Dashboard";
import ChatPage from "../ChatBox/ChatPage";
import "./NVNhaThuocDashboard.css";
import BroadcastEmail from "components/Common/BroadcastEmail/BroadcastEmail";
import BanThuoc from "../../components/NhanVienNhaThuoc/BanThuoc/BanThuoc";
import DanhSachDonThuoc from "../../components/NhanVienNhaThuoc/DanhSachDonThuoc/DanhSachDonThuoc";
import UpdateProfile from "../../components/Common/UpdateProfile/UpdateProfile";
import QuanLyDanhMucThuoc from "../../components/NhanVienNhaThuoc/QuanLyDanhMucThuoc/QuanLyDanhMucThuoc";
import QuanLyThuoc from "../../components/NhanVienNhaThuoc/QuanLyThuoc/QuanLyThuoc";
const { Sider, Content } = Layout;

const NhanVienNhaThuocDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [darkMode, setDarkMode] = useState(false);

  const user = useSelector((state) => state.account?.user);
  const isUserAuthenticated = useSelector(
    (state) => state.account?.isUserAuthenticated
  );
  const [collapsed, setCollapsed] = useState(false);
  const [dataUpdateDoctor, setDataUpdateDoctor] = useState(null);

  useEffect(() => {
    const fetchUserById = async () => {
      if (user?._id) {
        const res = await getUserById(user._id);
        if (res?.data) setDataUpdateDoctor(res.data);
      }
    };
    fetchUserById();
  }, [user?._id]);

  const handleLogoutClick = async () => {
    const res = await logoutUser();
    if (res) {
      dispatch(doLogoutAction());
      navigate("/login");
    }
  };

  if (!isUserAuthenticated) return <Navigate to="/login" replace />;

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.body.setAttribute("data-theme", "dark");
    }
  }, []);

  useEffect(() => {
    const theme = localStorage.getItem("theme");
    const root = document.getElementById("root");
    if (theme === "dark") {
      document.body.setAttribute("data-theme", "dark");
      root.classList.add("dark-theme");
    } else {
      document.body.removeAttribute("data-theme");
      root.classList.remove("dark-theme");
    }
  }, [darkMode]);

  const toggleTheme = (checked) => {
    setDarkMode(checked);
    const theme = checked ? "dark" : "light";
    localStorage.setItem("theme", theme);
    document.body.setAttribute("data-theme", theme);
  };

  const menuItems = [
    {
      type: "group",
      label: "Tổng quan",
      children: [
        {
          label: "Trang tổng quan",
          key: "dashboard-overview",
          icon: <DashboardOutlined />,
        },
      ],
    },
    {
      type: "group",
      label: "Nghiệp vụ",
      children: [
        { label: "Bán thuốc", key: "ban-thuoc", icon: <FaClipboardList /> },
        {
          label: "Danh sách đơn thuốc",
          key: "danh-sach-don-thuoc",
          icon: <FaFilePrescription />,
        },
        {
          label: "Quản lý danh mục thuốc",
          key: "quan-ly-danh-muc-thuoc",
          icon: <FolderOpenOutlined />,
        },
        {
          label: "Quản lý thuốc",
          key: "quan-ly-thuoc",
          icon: <MedicineBoxOutlined />,
        },
        { label: "Tin nhắn", key: "messages", icon: <MessageOutlined /> },
        { label: "Gửi Email", key: "send-email", icon: <MailOutlined /> },
      ],
    },

    {
      type: "group",
      label: "Tài khoản & Cài đặt",
      children: [
        {
          label: "Thông tin cá nhân",
          key: "thong-tin-ca-nhan",
          icon: <ProfileOutlined />,
        },
        {
          label: "Đổi mật khẩu",
          key: "change-password",
          icon: <KeyOutlined />,
        },

        {
          label: "Đăng xuất",
          key: "logout",
          icon: <LogoutOutlined />,
          danger: true,
        },
      ],
    },
  ];

  const handleMenuClick = ({ key }) => {
    if (key === "logout") handleLogoutClick();
    else navigate(key);
  };

  return (
    <Layout>
      <HeaderDashboard collapsed={collapsed} setCollapsed={setCollapsed} />
      <Layout>
        <Sider
          width={240}
          theme={darkMode ? "dark" : "light"}
          collapsible
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          breakpoint="md"
          collapsedWidth={90}
          className="sidebar-menu"
        >
          <div className="sidebar-scroll-wrapper">
            <Menu
              mode="inline"
              selectedKeys={[location.pathname.split("/").pop()]}
              onClick={handleMenuClick}
              items={menuItems}
              style={{ paddingLeft: collapsed ? 0 : 12 }}
            />
            <div className="theme-toggle">
              <span style={{ marginRight: 8, fontSize: 18 }}>
                {darkMode ? <FaMoon /> : <FaSun />}
              </span>
              <Switch
                checked={darkMode}
                onChange={toggleTheme}
                checkedChildren={<FaMoon />}
                unCheckedChildren={<FaSun />}
              />
            </div>
          </div>
        </Sider>

        <Content
          style={{
            background: "#f0f2f5",
            marginLeft: collapsed ? 90 : 240,
            transition: "all 0.3s ease",
          }} //paddingLeft: collapsed ? 90 : 240
        >
          <div className="dashboard-content-wrapper">
            <Routes>
              <Route
                path="dashboard-overview"
                element={<DashboardOverview />}
              />
              <Route path="ban-thuoc" element={<BanThuoc />} />
              <Route
                path="danh-sach-don-thuoc"
                element={<DanhSachDonThuoc />}
              />
              <Route
                path="quan-ly-danh-muc-thuoc"
                element={<QuanLyDanhMucThuoc />}
              />
              <Route path="quan-ly-thuoc" element={<QuanLyThuoc />} />
              <Route path="messages" element={<ChatPage />} />
              <Route path="send-email" element={<BroadcastEmail />} />
              <Route path="thong-tin-ca-nhan" element={<UpdateProfile />} />
              <Route path="change-password" element={<ChangePasswordModal />} />

              <Route
                path="*"
                element={<Navigate to="dashboard-overview" replace />}
              />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default NhanVienNhaThuocDashboard;
