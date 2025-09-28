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
import { FaSun, FaMoon, FaClipboardList } from "react-icons/fa";

import {
  useNavigate,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";

import { doLogoutAction } from "@redux/account/accountSlice";

import DashboardOverview from "components/Doctor/DashboardOverview/DashboardOverview";
import Appointment from "components/Doctor/Appointment/Appointments";
import PatientProfile from "components/Doctor/PatientProfile/PatientProfile";
import UpdateProfile from "components/Common/UpdateProfile/UpdateProfile";
import DoctorWorkSchedule from "components/Doctor/DoctorWorkSchedule/DoctorWorkSchedule";
import ChangePasswordModal from "components/Common/ChangePasswordModal/ChangePasswordModal";
import HeaderDashboard from "components/Layout/Header/Header.Dashboard";
import BroadcastEmail from "components/Common/BroadcastEmail/BroadcastEmail";
import ChatPage from "../ChatBox/ChatPage";
import "./DoctorDashboard.css";
import MedicalReport from "components/Doctor/MedicalReport/MedicalReport";
import VideoCallPage from "../VideoCall/VideoCallPage";
import DoctorCreatePost from "../../components/Doctor/Article/Article";
import { getUserById } from "../../services/user.api";
import { logoutUser } from "../../services/auth.api";
const { Sider, Content } = Layout;

const DoctorDashboard = () => {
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
      label: "Khám chữa bệnh",
      children: [
        {
          label: "Lịch khám",
          key: "calendar",
          icon: <CalendarOutlined />,
          children: [
            {
              label: "Lịch hẹn",
              key: "appointment",
              icon: <SolutionOutlined />,
            },
            {
              label: "Lịch làm việc",
              key: "schedule",
              icon: <ScheduleOutlined />,
            },
          ],
        },
        { label: "Hồ sơ bệnh nhân", key: "patient", icon: <IdcardOutlined /> },
        {
          label: "Bài viết",
          key: "article",
          icon: <FileTextOutlined />,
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
          label: "Thông tin bác sĩ",
          key: "doctorinfo",
          icon: <ProfileOutlined />,
        },
        {
          label: "Đổi mật khẩu",
          key: "changepassword",
          icon: <KeyOutlined />,
        },
        {
          label: "Cài đặt",
          key: "settings",
          icon: <SettingOutlined />,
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
              <Route path="medical-report" element={<MedicalReport />} />
              <Route path="appointment" element={<Appointment />} />
              <Route path="patient" element={<PatientProfile />} />
              <Route path="schedule" element={<DoctorWorkSchedule />} />
              <Route path="send-email" element={<BroadcastEmail />} />
              <Route path="messages" element={<ChatPage />} />
              <Route path="doctorinfo" element={<UpdateProfile />} />
              <Route path="changepassword" element={<ChangePasswordModal />} />
              <Route path="video-call" element={<VideoCallPage />} />
              <Route path="article" element={<DoctorCreatePost />} />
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

export default DoctorDashboard;
