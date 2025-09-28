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
} from "@ant-design/icons";
import { FaSun, FaMoon } from "react-icons/fa";

import {
  useNavigate,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";

import { getUserById } from "services/user.api";
import { doLogoutAction } from "@redux/account/accountSlice";

import DashboardOverview from "components/KyThuatVienChanDoanHinhAnh/DashboardOverview/DashboardOverview";
import UpdateProfile from "../../components/Common/UpdateProfile/UpdateProfile";
import ChangePasswordModal from "components/Common/ChangePasswordModal/ChangePasswordModal";
import HeaderDashboard from "components/Layout/Header/Header.Dashboard";
import DanhSachChanDoan from "../../components/KyThuatVienChanDoanHinhAnh/YeuCauChanDoan/YeuCauChanDoan";
import PatientTestRecords from "../../components/KyThuatVienChanDoanHinhAnh/HoSoBenhNhan/HoSoBenhNhan";
import BroadcastEmail from "../../components/Common/BroadcastEmail/BroadcastEmail";
import "./KtvChanDoanHinhAnh.css";
import { logoutUser } from "../../services/auth.api";
import ChatPage from "../ChatBox/ChatPage";
const { Sider, Content } = Layout;

const KtvChanDoanHinhAnhDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [darkMode, setDarkMode] = useState(false);

  const user = useSelector((state) => state.account?.user);
  const isUserAuthenticated = useSelector(
    (state) => state.account?.isUserAuthenticated
  );
  const [collapsed, setCollapsed] = useState(false);
  const [dataUpdateAdmin, setDataUpdateAdmin] = useState(null);

  useEffect(() => {
    const fetchUserById = async () => {
      if (user?._id) {
        const res = await getUserById(user._id);
        if (res?.data) setDataUpdateAdmin(res.data);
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
      label: "tổng quan",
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
      label: "THÔNG TIN CHẨN ĐOÁN",
      children: [
        {
          label: "Yêu cầu chẩn đoán hình ảnh",
          key: "chan-doan-hinh-anh",
          icon: <FileTextOutlined />,
        },
        {
          label: "Hồ sơ bệnh nhân",
          key: "ho-so-benh-nhan",
          icon: <SolutionOutlined />,
        },
        {
          label: "Lịch làm việc",
          key: "schedule",
          icon: <ScheduleOutlined />,
        },
        { label: "Tin nhắn", key: "messages", icon: <MessageOutlined /> },

        {
          label: "Gửi Email",
          key: "send-email",
          icon: <MailOutlined />,
        },
      ],
    },
    {
      type: "group",
      label: "THÔNG TIN TÀI KHOẢN",
      children: [
        {
          label: "Thông tin cá nhân",
          key: "thong-tin-ca-nhan",
          icon: <ProfileOutlined />,
        },
        {
          label: "Đổi mật khẩu ",
          key: "mat-khau",
          icon: <KeyOutlined />,
        },
        // {
        //   label: "Cài đặt",
        //   key: "settings",
        //   icon: <SettingOutlined />,
        // },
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
          style={{ background: "#f0f2f5", marginLeft: collapsed ? 0 : 240 }}
        >
          <div className="dashboard-content-wrapper">
            <Routes>
              <Route
                path="dashboard-overview"
                element={<DashboardOverview />}
              />
              <Route path="thong-tin-ca-nhan" element={<UpdateProfile />} />
              <Route path="mat-khau" element={<ChangePasswordModal />} />
              <Route path="chan-doan-hinh-anh" element={<DanhSachChanDoan />} />
              <Route path="ho-so-benh-nhan" element={<PatientTestRecords />} />
              <Route path="messages" element={<ChatPage />} />

              <Route path="send-email" element={<BroadcastEmail />} />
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

export default KtvChanDoanHinhAnhDashboard;
