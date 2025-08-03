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

import { getUserById, logoutUser } from "services/user/user.auth.services";
import { doLogoutAction } from "@redux/account/accountSlice";

import DashboardOverview from "components/Admin/DashboardOverview/DashboardOverview";
import DoctorUpdate from "components/Admin/DoctorInformation/DoctorUpdate";
import DepartmentManagement from "../../components/Admin/Department/Department";
import PositionManagement from "../../components/Admin/Position/Position";
import DoctorWorkSchedule from "components/Doctor/DoctorWorkSchedule/DoctorWorkSchedule";
import ChangePasswordModal from "components/Admin/ChangePasswordModal/ChangePasswordModal";
import UserManagement from "../../components/Admin/User/UserManagement";
import HeaderDashboard from "components/Admin/Header/Header.Dashboard";
import "./AdminDashboard.css";
const { Sider, Content } = Layout;

const AdminDashboard = () => {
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
      label: "Overview",
      children: [
        { label: "Dashboard", key: "dashboard", icon: <DashboardOutlined /> },
        {
          label: "Lịch",
          key: "calendar",
          icon: <CalendarOutlined />,
          children: [
            {
              label: "Lịch làm việc",
              key: "schedule",
              icon: <ScheduleOutlined />,
            },
            {
              label: "Cuộc họp",
              key: "appointment",
              icon: <SolutionOutlined />,
            },
          ],
        },
        {
          label: "Quản lý danh mục",
          key: "category",
          icon: <FileTextOutlined />,
          children: [
            {
              label: "Chuyên khoa",
              key: "department",
              icon: <ScheduleOutlined />,
            },
            {
              label: "Chức vụ",
              key: "position",
              icon: <MessageOutlined />,
            },
          ],
        },
        { 
          label: "Người dùng", 
          key: "user", 
          icon: <IdcardOutlined /> 
        },
      ],
    },
    {
      type: "group",
      label: "Preference",
      children: [
        {
          label: "Quản lý tài khoản",
          key: "account",
          icon: <UserOutlined />,
          children: [
            {
              label: "Thông tin cá nhân",
              key: "doctorinfo",
              icon: <ProfileOutlined />,
            },
            {
              label: "Đổi mật khẩu ",
              key: "changepassword",
              icon: <KeyOutlined />,
            },
          ],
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
          style={{ background: "#f0f2f5", marginLeft: collapsed ? 0 : 240 }}
        >
          <div className="dashboard-content-wrapper">
            <Routes>
              <Route path="dashboard" element={<DashboardOverview />} />
              <Route path="schedule" element={<DoctorWorkSchedule />} />
              <Route path="department" element={<DepartmentManagement />} />
              <Route path="position" element={<PositionManagement />} />
              <Route path="user" element={<UserManagement />} />
              <Route path="doctorinfo" element={<DoctorUpdate />} />
              <Route path="changepassword" element={<ChangePasswordModal />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminDashboard;
