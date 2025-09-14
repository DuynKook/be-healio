import { Layout, Menu, Input, Avatar, Badge, Dropdown } from "antd";
import {
  LogoutOutlined,
  BellOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  DownOutlined
} from "@ant-design/icons";

import {
  useNavigate,
  Navigate,
  useLocation,
} from "react-router-dom";

import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { doLogoutAction } from "@redux/account/accountSlice";
import "./Header.Dashboard.css";
import { getUserById } from "../../../services/user.api";
import { logoutUser } from "../../../services/auth.api";

const { Header } = Layout;

const HeaderDashboard = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.account?.user);
  const isUserAuthenticated = useSelector(
    (state) => state.account?.isUserAuthenticated
  );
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
  const roleLabels = {
    BacSi: "BÁC SĨ",
    Admin: "QUẢN TRỊ VIÊN",
    KeToan: "KẾ TOÁN",
    NhanVienNhaThuoc: "NHÂN VIÊN NHÀ THUỐC",
    TruongKhoa: "TRƯỞNG KHOA",
    KyThuatVienXetNghiem: "KỸ THUẬT VIÊN XÉT NGHIỆM",
    KyThuatVienChanDoanHinhAnh: "KỸ THUẬT VIÊN CHẨN ĐOÁN HÌNH ẢNH",
    QuanLyNhanSu: "QUẢN LÝ NHÂN SỰ",
  };
  const getRoleLabel = (role) => roleLabels[role] || role;
  return (
      <Header className="dashboard-header">
        <div className="header-left">
          {collapsed ? (
            <MenuUnfoldOutlined
              className="toggle-icon"
              onClick={() => setCollapsed(false)}
            />
          ) : (
            <MenuFoldOutlined
              className="toggle-icon"
              onClick={() => setCollapsed(true)}
            />
          )}
          <div className="header-brand">
            <img
              src="/assets/images/logo/healio_logo-removebg-preview.png"
              alt="Healio Logo"
              className="logo-image"
            />
            <span className="logo-text">Healio</span>
          </div>
        </div>

        <div className="header-right">
          <Badge count={3} offset={[-2, 2]}>
            <BellOutlined className="notification-icon" />
          </Badge>

          <Dropdown
            overlay={
              <Menu>
                <Menu.Item key="logout" onClick={handleLogoutClick} danger>
                  <LogoutOutlined style={{ marginRight: 8 }} />Logout
                </Menu.Item>
              </Menu>
            }
            placement="bottomRight"
            trigger={["click"]}
          >
            <div
              className="user-dropdown"
              style={{
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div className="user-info" style={{ textAlign: "right" }}>
                <div className="doctor-name">{user?.fullName}</div>
                <div className="doctor-role">{getRoleLabel(user?.role)}</div>
              </div>
              <Avatar
                src={
                  dataUpdateDoctor?.avatar
                    ? `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${user?.avatar || dataUpdateDoctor?.avatar}`
                    : undefined
                }
                alt="avatar"
                className="doctor-avatar"
              />
              <DownOutlined style={{ fontSize: 12, color: "#999" }} />
            </div>
          </Dropdown>

        </div>
      </Header>
  );
};

export default HeaderDashboard;
