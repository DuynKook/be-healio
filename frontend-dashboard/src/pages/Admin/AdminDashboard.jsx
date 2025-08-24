import { Layout, Menu, Switch } from "antd";
import {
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
import CapNhatAdmin from "../../components/Admin/ThongTinAdmin/CapNhatAdmin";
import DepartmentManagement from "../../components/Admin/QuanLyChuyenKhoa/QuanLyChuyenKhoa";
import PositionManagement from "../../components/Admin/QuanLyChucVu/QuanLyChucVu";
import ChangePasswordModal from "components/Admin/ChangePasswordModal/ChangePasswordModal";
import UserManagement from "../../components/Admin/QuanLyNhanSu/UserManagement";
import PostManagement from "../../components/Admin/QuanLyBaiViet/QuanLyBaiViet";
import RoleManagement from "../../components/Admin/QuanLyVaiTro/QuanLyVaiTro";
import PatientManagement from "../../components/Admin/QuanLyBenhNhan/QuanLyBenhNhan";
import ArticleTopicManagement from "../../components/Admin/QuanLyBaiViet/ChuDeBaiViet";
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
      label: "QUẢN LÝ",
      children: [
        { label: "Trang chủ", key: "dashboard", icon: <HomeOutlined  /> },
        { 
          label: "Quản lý nhân sự", 
          key: "nhan-su", 
          icon: <TeamOutlined  /> 
        },
        { 
          label: "Quản lý bệnh nhân", 
          key: "benh-nhan", 
          icon: <SolutionOutlined  /> 
        },
        {
          label: "Quản lý chuyên khoa",
          key: "chuyen-khoa",
          icon: <AppstoreOutlined  />,
        },
        {
          label: "Quản lý chức vụ",
          key: "chuc-vu",
          icon: <PartitionOutlined  />,
        },
        {
          label: "Quản lý vai trò",
          key: "vai-tro",
          icon: <CrownOutlined  />,
        },
        {
          label: "Quản lý bài viết",
          key: "quan-ly-bai-viet",
          icon: <ReadOutlined />,
          children: [
            {
              label: "Bài viết",
              key: "bai-viet",
              icon: <FileDoneOutlined />, // icon mới cho bài viết
            },
            {
              label: "Chủ đề bài viết",
              key: "chu-de-bai-viet",
              icon: <TagsOutlined />,
            },
          ],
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
          icon: <UserOutlined  />,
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
              <Route path="dashboard" element={<DashboardOverview />} />
              <Route path="chuyen-khoa" element={<DepartmentManagement />} />
              <Route path="chuc-vu" element={<PositionManagement />} />
              <Route path="vai-tro" element={<RoleManagement />} />
              <Route path="nhan-su" element={<UserManagement />} />
              <Route path="benh-nhan" element={<PatientManagement />} />
              <Route path="bai-viet" element={<PostManagement />} />
              <Route path="chu-de-bai-viet" element={<ArticleTopicManagement />} />
              <Route path="thong-tin-ca-nhan" element={<CapNhatAdmin />} />
              <Route path="mat-khau" element={<ChangePasswordModal />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminDashboard;
