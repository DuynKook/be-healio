import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Row,
  Tabs,
  message,
  notification,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginUser, createUser } from "services/auth.user/user.auth.services";
import { doLoginAction } from "@redux/account/accountSlice";
import dayjs from "dayjs";

const AuthPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formLogin] = Form.useForm();
  const [formRegister] = Form.useForm();
  const location = useLocation();
  const [isLoadingLogin, setIsLoadingLogin] = useState(false);
  const [isLoadingRegister, setIsLoadingRegister] = useState(false);
  const [remember, setRemember] = useState(false);

  // Load tài khoản ghi nhớ
  useEffect(() => {
    const rememberedUser = localStorage.getItem("rememberedUser");
    if (rememberedUser) {
      const account = JSON.parse(rememberedUser);
      formLogin.setFieldsValue({
        username: account.username,
        password: account.password,
        remember: true,
      });
      setRemember(true);
    }
  }, [formLogin]);

  /** Xử lý login */
  const handleLogin = async ({ username, password }) => {
    setIsLoadingLogin(true);
    try {
      const res = await loginUser(username, password);
      const { user, accessToken: token } = res.data;

      // Lưu thông tin nếu nhớ tài khoản
      if (remember) {
        localStorage.setItem(
          "rememberedUser",
          JSON.stringify({ username, password })
        );
      } else {
        localStorage.removeItem("rememberedUser");
      }

      // Dispatch login
      dispatch(doLoginAction({ user, token }));
      formLogin.resetFields();

      notification.success({
        message: "Đăng nhập thành công!",
        description: `Chào mừng ${user.fullName || "người dùng"}`,
        duration: 3,
      });

      // === FIX REDIRECT: về trang trước khi login ===
      const redirectPath = localStorage.getItem("redirectBooking");
      const finalPath = redirectPath || "/";

      navigate(finalPath, { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Đã có lỗi xảy ra";
      notification.error({
        message: "Đăng nhập thất bại",
        description: msg,
      });
    } finally {
      setIsLoadingLogin(false);
    }
  };

  /** Xử lý register */
  const handleRegister = async (values) => {
    setIsLoadingRegister(true);
    try {
      const {
        fullName,
        email,
        phone,
        username,
        password,
        address,
        dateOfBirth,
      } = values;
      await createUser({
        fullName,
        email,
        phone,
        username,
        password,
        address,
        dateOfBirth: dayjs(dateOfBirth, "DD/MM/YYYY").format("YYYY-MM-DD"),
      });
      message.success("Đăng ký thành công!");
      formRegister.resetFields();
      notification.success({
        message: "Đăng ký thành công!",
        duration: 3,
      });
    } catch (error) {
      const errMsg = error?.response?.data?.message || error.message;
      notification.error({
        message: "Đăng ký không thành công!",
        description: errMsg,
      });
    } finally {
      setIsLoadingRegister(false);
    }
  };

  /** Tạo password random */
  const generateRandomPassword = (length = 10) => {
    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
    return Array.from({ length }, () =>
      characters.charAt(Math.floor(Math.random() * characters.length))
    ).join("");
  };

  return (
    <div
      className="auth-wrapper"
      style={{
        backgroundImage: 'url("/assets/images/slide-5.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        className="auth-box"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          padding: 32,
          borderRadius: 12,
          maxWidth: 500,
          width: "100%",
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
        }}
      >
        <Tabs
          defaultActiveKey={
            location.pathname === "/register" ? "register" : "login"
          }
          activeKey={location.pathname === "/register" ? "register" : "login"}
          onChange={(key) => navigate(`/${key}`)}
          centered
          size="large"
        >
          {/* Đăng nhập */}
          <Tabs.TabPane tab="Đăng Nhập" key="login">
            <Form form={formLogin} layout="vertical" onFinish={handleLogin}>
              <Form.Item
                label="Tên đăng nhập"
                name="username"
                rules={[
                  { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                ]}
                hasFeedback
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
                hasFeedback
              >
                <Input.Password
                  onKeyDown={(e) => e.key === "Enter" && formLogin.submit()}
                />
              </Form.Item>
              <Form.Item>
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                >
                  Ghi nhớ tài khoản
                </Checkbox>
              </Form.Item>
              <Form.Item>
                <Button
                  loading={isLoadingLogin}
                  type="primary"
                  htmlType="submit"
                  block
                >
                  Đăng nhập
                </Button>
              </Form.Item>
            </Form>
          </Tabs.TabPane>

          {/* Đăng ký */}
          <Tabs.TabPane tab="Đăng Ký" key="register">
            <Form
              form={formRegister}
              layout="vertical"
              onFinish={handleRegister}
              className="register-form-container"
            >
              <Form.Item
                label="Họ tên"
                name="fullName"
                rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
                hasFeedback
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Email"
                name="email"
                rules={[{ required: true, message: "Vui lòng nhập email!" }]}
                hasFeedback
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Username"
                name="username"
                rules={[{ required: true, message: "Vui lòng nhập username!" }]}
                hasFeedback
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
                hasFeedback
              >
                <Input.Password />
              </Form.Item>
              <Form.Item
                label="Ngày sinh"
                name="dateOfBirth"
                rules={[
                  { required: true, message: "Vui lòng chọn ngày sinh!" },
                ]}
              >
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item
                label="Số điện thoại"
                name="phone"
                rules={[
                  { required: true, message: "Vui lòng nhập số điện thoại!" },
                ]}
                hasFeedback
              >
                <Input />
              </Form.Item>
              <Form.Item
                label="Địa chỉ"
                name="address"
                rules={[{ required: true, message: "Vui lòng nhập địa chỉ!" }]}
                hasFeedback
              >
                <Input />
              </Form.Item>
              <Form.Item>
                <div style={{ display: "flex", gap: 10 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isLoadingRegister}
                    block
                  >
                    Đăng ký
                  </Button>
                  <Button
                    danger
                    onClick={() => {
                      const randomPassword = generateRandomPassword();
                      formRegister.setFieldsValue({ password: randomPassword });
                    }}
                  >
                    Tạo mật khẩu
                  </Button>
                </div>
              </Form.Item>
            </Form>
          </Tabs.TabPane>
        </Tabs>
      </div>
    </div>
  );
};

export default AuthPage;
