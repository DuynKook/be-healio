import { Layout, Menu, Switch } from "antd";
import {
  DashboardOutlined,
  MessageOutlined,
  
  HomeOutlined,
  LogoutOutlined,
  KeyOutlined,
  UserOutlined,
  TeamOutlined,
  SolutionOutlined,
  AppstoreOutlined,
  PartitionOutlined,
  CrownOutlined,
  TagsOutlined,
  ReadOutlined,
  FileDoneOutlined,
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

import { doLogoutAction } from "@redux/account/accountSlice";

import DashboardOverview from "components/Admin/DashboardOverview/DashboardOverview";
import UpdateProfile from "../../components/Common/UpdateProfile/UpdateProfile";
import ChangePasswordModal from "components/Common/ChangePasswordModal/ChangePasswordModal";
import UserManagement from "../../components/Admin/QuanLyTaiKhoan/UserManagement";
import PostManagement from "../../components/Admin/QuanLyBaiViet/QuanLyBaiViet";
import ArticleTopicManagement from "../../components/Admin/QuanLyBaiViet/ChuDeBaiViet";
import RoleManagement from "../../components/Admin/QuanLyVaiTro/QuanLyVaiTro";
import HeaderDashboard from "components/Layout/Header/Header.Dashboard";
import BroadcastEmail from "../../components/Common/BroadcastEmail/BroadcastEmail";
import ApprovePostManagement from "../../components/Admin/QuanLyBaiViet/DuyetBaiViet";
import "./AdminDashboard.css";
import { getUserById } from "../../services/user.api";
import { logoutUser } from "../../services/auth.api";
import ChatPage from "../ChatBox/ChatPage";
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
      label: "QUẢN LÝ",
      children: [
        {
          label: "Quản lý tài khoản",
          key: "tai-khoan",
          icon: <TeamOutlined />,
        },
        {
          label: "Quản lý vai trò",
          key: "vai-tro",
          icon: <TeamOutlined />,
        },
        {
          label: "Quản lý bài viết",
          key: "quan-ly-bai-viet",
          icon: <ReadOutlined />,
          children: [
            {
              label: "Duyệt bài viết",
              key: "duyet-bai-viet",
              icon: <SolutionOutlined />,
            },
            {
              label: "Bài viết",
              key: "bai-viet",
              icon: <FileDoneOutlined />,
            },
            {
              label: "Chủ đề bài viết",
              key: "chu-de-bai-viet",
              icon: <TagsOutlined />,
            },
          ],
        },
        { label: "Tin nhắn", key: "messages", icon: <MessageOutlined /> },

        { label: "Gửi Email", key: "send-email", icon: <MailOutlined /> },
      ],
    },
    {
      type: "group",
      label: "THÔNG TIN TÀI KHOẢN",
      children: [
        {
          label: "Thông tin cá nhân",
          key: "thong-tin-ca-nhan",
          icon: <UserOutlined />,
        },
        {
          label: "Đổi mật khẩu ",
          key: "mat-khau",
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
          style={{ background: "#f0f2f5", marginLeft: collapsed ? 0 : 240 }}
        >
          <div className="dashboard-content-wrapper">
            <Routes>
              <Route
                path="dashboard-overview"
                element={<DashboardOverview />}
              />
              <Route path="tai-khoan" element={<UserManagement />} />
              <Route path="vai-tro" element={<RoleManagement />} />
              <Route path="bai-viet" element={<PostManagement />} />
              <Route
                path="chu-de-bai-viet"
                element={<ArticleTopicManagement />}
              />
              <Route
                path="duyet-bai-viet"
                element={<ApprovePostManagement />}
              />
              <Route path="thong-tin-ca-nhan" element={<UpdateProfile />} />
              <Route path="mat-khau" element={<ChangePasswordModal />} />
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

export default AdminDashboard;
