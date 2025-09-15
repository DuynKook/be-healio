import { Layout, Menu } from "antd";
import {
  FileTextOutlined,
  UserOutlined,
  KeyOutlined,
  LogoutOutlined,
  MessageOutlined,
  ProfileOutlined,
} from "@ant-design/icons";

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

import ProfilePatient from "components/ProfilePatient/ProfilePatient";
import MedicalHistory from "../../components/PhieuKhamBenh/LichSuKhamBenh";
import ListMedicalExamination from "../../components/PhieuKhamBenh/DanhSachPhieuKham";
// import PhieuKhamTable from "components/PhieuKhamBenh/PhieuKhamBenh";
import PatientUpdate from "components/PatientInformation/PatientUpdate";
import ChangePasswordForm from "components/ModalChangePassword/ModalChangePassword";
import ProfileListPage from "pages/Profiles/ProfileListPage";
import ProfileCreateFormPage from "pages/Profiles/ProfileCreateFormPage";
import ProfileUpdateFormPage from "pages/Profiles/ProfileUpdateFormPage";
import "./Dashboard.scss";
import ChatPage from "../ChatBox/ChatPage";
import VideoCallPage from "../VideoCall/VideoCallPage";
import { getUserById } from "../../services/user.api";
import { logoutUser } from "../../services/auth.api";

const { Sider, Content } = Layout;

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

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

  const menuItems = [
    {
      type: "group",
      label: "Hồ sơ bệnh nhân",
      children: [
        {
          label: "Hồ sơ của tôi",
          key: "profile",
          icon: <FileTextOutlined />,
        },
        {
          label: "Danh sách phiếu khám",
          key: "list-examination",
          icon: <FileTextOutlined />,
        },
        {
          label: "Lịch sử khám bệnh",
          key: "medical-history",
          icon: <ProfileOutlined />,
        },
      ],
    },
    {
      type: "messages",
      label: "Tin nhắn",
      key: "messages",
      icon: <MessageOutlined />,
    },
    {
      type: "group",
      label: "Tài khoản của tôi",
      children: [
        {
          label: "Thông tin người dùng",
          key: "userinfo",
          icon: <UserOutlined />,
        },
        {
          label: "Đổi mật khẩu",
          key: "changepassword",
          icon: <KeyOutlined />,
        },
      ],
    },
  ];

  const handleMenuClick = ({ key }) => {
    if (key === "logout") handleLogoutClick();
    else navigate(key);
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout>
        <Sider
          theme="light"
          width={300}
          collapsible
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          className="sidebar-menu"
        >
          <div className="sidebar-scroll-wrapper">
            <div className="logout-wrapper">
              <Menu
                mode="inline"
                selectedKeys={[location.pathname.split("/").pop()]}
                onClick={handleMenuClick}
                items={menuItems}
                style={{ paddingLeft: collapsed ? 0 : 12 }}
              />
              <Menu
                mode="inline"
                onClick={() => handleLogoutClick()}
                items={[
                  {
                    label: "Đăng xuất",
                    key: "logout",
                    icon: <LogoutOutlined />,
                    danger: true,
                  },
                ]}
                style={{ marginTop: 12, borderTop: "1px solid #f0f0f0" }}
              />
            </div>
          </div>
        </Sider>

        <Content style={{ padding: 24, background: "#fff" }}>
          <Routes>
            <Route path="messages" element={<ChatPage />} />
            <Route path="profile" element={<ProfilePatient />} />
            <Route path="medical-history" element={<MedicalHistory />} />
            <Route
              path="list-examination"
              element={<ListMedicalExamination />}
            />
            <Route path="userinfo" element={<PatientUpdate />} />
            <Route path="changepassword" element={<ChangePasswordForm />} />
            <Route path="video-call" element={<VideoCallPage />} />
            <Route path="chon-ho-so" element={<ProfileListPage />} />
            <Route path="tao-ho-so" element={<ProfileCreateFormPage />} />
            <Route
              path="cap-nhat-ho-so/:id"
              element={<ProfileUpdateFormPage />}
            />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Dashboard;
