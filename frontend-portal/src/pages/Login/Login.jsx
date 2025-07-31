import {
  Button,
  Checkbox,
  DatePicker,
  Form,
  Input,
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

  const handleLogin = async ({ username, password }) => {
    setIsLoadingLogin(true);
    try {
      const res = await loginUser(username, password);
      const { user, accessToken: token } = res.data;

      if (remember) {
        localStorage.setItem(
          "rememberedUser",
          JSON.stringify({ username, password })
        );
      } else {
        localStorage.removeItem("rememberedUser");
      }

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
      navigate("/login");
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
        style={{
          background: "white",
          padding: 24,
          borderRadius: 8,
          maxWidth: 600,
          width: "100%",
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

          <Tabs.TabPane tab="Đăng Ký" key="register">
            <Form
              form={formRegister}
              layout="vertical"
              onFinish={handleRegister}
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
                rules={[
                  { required: true, message: "Vui lòng nhập email!" },
                  { type: "email", message: "Email không hợp lệ!" },
                ]}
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
                rules={[
                  { required: true, message: "Vui lòng nhập mật khẩu!" },
                  { min: 6, message: "Mật khẩu phải ít nhất 6 ký tự!" },
                ]}
                hasFeedback
              >
                <Input.Password />
              </Form.Item>
              <Form.Item
                label="Ngày sinh"
                name="dateOfBirth"
                rules={[
                  { required: true, message: "Vui lòng chọn ngày sinh!" },
                  () => ({
                    validator(_, value) {
                      if (!value || value.isBefore(dayjs(), "day")) {
                        return Promise.resolve();
                      }
                      return Promise.reject("Ngày sinh không hợp lệ!");
                    },
                  }),
                ]}
              >
                <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item
                label="Số điện thoại"
                name="phone"
                rules={[
                  { required: true, message: "Vui lòng nhập số điện thoại!" },
                  {
                    pattern: /^0\d{9}$/,
                    message:
                      "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0!",
                  },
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
                    disabled={isLoadingRegister}
                    onClick={() => {
                      const randomPassword = generateRandomPassword();
                      formRegister.setFieldsValue({ password: randomPassword });
                      message.info(`Mật khẩu vừa tạo: ${randomPassword}`);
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
