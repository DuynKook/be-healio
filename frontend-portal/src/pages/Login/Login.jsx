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
import { loginUser, createUser, googleLogin } from "services/auth.user/user.auth.services";
import { doLoginAction } from "@redux/account/accountSlice";
import { GoogleLogin } from "@react-oauth/google";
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

  const handleGoogleLogin = async (credentialResponse) => {
    console.log("Google credentialResponse:", credentialResponse);
    try {
      
      const token = credentialResponse.credential;
      // console.log(credential);
      console.log(token);
      if (!token) return;

      const data = await googleLogin(token);

      // Lưu token và user vào localStorage
      dispatch(doLoginAction({ user: data.data.user, token: data.data.accessToken }));

      message.success("Đăng nhập thành công!");
      console.log("Login success:", data);
      navigate("/");
    } catch (err) {
      console.error("Đăng nhập Google thất bại. Vui lòng thử lại!", err);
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
                name="username"
                label="Tên đăng nhập"
                rules={[
                  { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      const allowedPattern = /^[a-zA-Z0-9@_]+$/;

                      if (!allowedPattern.test(value)) {
                        return Promise.reject(
                          "Username chỉ được chứa chữ, số, và các ký tự đặc biệt: @, _"
                        );
                      }

                      if (value.length < 4) {
                        return Promise.reject(
                          "Username phải có ít nhất 4 ký tự!"
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
                hasFeedback
              >
                <Input placeholder="Nhập username" />
              </Form.Item>
              {/* <Form.Item
                name="username"
                label="Tên đăng nhập"
                rules={[
                  { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                ]}
                hasFeedback
              >
                <Input placeholder="Nhập username" />
              </Form.Item> */}

              <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[
                  { required: true, message: "Vui lòng nhập mật khẩu!" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      const rules = [
                        { regex: /.{8,}/, message: "phải có ít nhất 8 ký tự!" },
                        {
                          regex: /[A-Z]/,
                          message: "phải chứa ít nhất 1 chữ hoa!",
                        },
                        {
                          regex: /[0-9]/,
                          message: "phải chứa ít nhất 1 chữ số!",
                        },
                        {
                          regex: /[!@#$%^&*(),.?":{}|<>]/,
                          message: "phải chứa ít nhất 1 ký tự đặc biệt!",
                        },
                        {
                          regex: /^\S*$/,
                          message: "không được chứa khoảng trắng!",
                        },
                      ];

                      for (const rule of rules) {
                        if (!rule.regex.test(value)) {
                          return Promise.reject(`Mật khẩu ${rule.message}`);
                        }
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
                hasFeedback
              >
                <Input.Password
                  placeholder="Nhập mật khẩu"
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
              <Form.Item style={{ textAlign: "center" }}>
                <Button
                  loading={isLoadingLogin}
                  type="primary"
                  htmlType="submit"
                  block
                  style={{ width: "auto" }}
                >
                  Đăng nhập
                </Button>
              </Form.Item>
            </Form>
            {/* Hoặc đăng nhập với */}
            <div style={{ textAlign: "center", margin: "16px 0" }}>
                Hoặc đăng nhập với
            </div>
            {/* ---- Đăng nhập bằng Google ---- */}
            <div style={{ textAlign: "center", marginTop: 16 }}>
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => {
                  console.log("Google login failed");
                }}
                theme="outline"       // giao diện: "outline" hoặc "filled_black"
                size="large"          // kích thước: "small", "medium", "large"
                shape="circle"        // hình dạng nút: "circle" hoặc "rectangular"
                text="signin_with"    // text: "signin_with", "signup_with", "continue_with", "signin"
                logo_alignment="left" // căn logo: "left" hoặc "center"
              />
            </div> 
          </Tabs.TabPane>

          <Tabs.TabPane tab="Đăng Ký" key="register">
            <Form
              form={formRegister}
              layout="vertical"
              onFinish={handleRegister}
            >
              {/* Họ tên */}
              <Form.Item
                label="Họ tên"
                name="fullName"
                rules={[
                  { required: true, message: "Vui lòng nhập họ tên!" },
                  {
                    pattern: /^[a-zA-ZÀ-ỹ\s]+$/,
                    message: "Họ tên chỉ được chứa chữ cái và khoảng trắng!",
                  },
                ]}
                hasFeedback
              >
                <Input placeholder="Nhập họ tên" />
              </Form.Item>

              {/* Email */}
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Vui lòng nhập email!" },
                  { type: "email", message: "Email không hợp lệ!" },
                ]}
                hasFeedback
              >
                <Input placeholder="Nhập email" />
              </Form.Item>

              {/* Username */}
              {/* <Form.Item
                label="Username"
                name="username"
                rules={[
                  { required: true, message: "Vui lòng nhập username!" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();
                      if (!/^[a-zA-Z0-9@_]{4,20}$/.test(value)) {
                        return Promise.reject(
                          "Username từ 4–20 ký tự, chỉ gồm chữ, số, @ và _"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
                hasFeedback
              >
                <Input />
              </Form.Item> */}
              <Form.Item
                name="username"
                label="Tên đăng nhập"
                rules={[
                  { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      const allowedPattern = /^[a-zA-Z0-9@_]+$/;

                      if (!allowedPattern.test(value)) {
                        return Promise.reject(
                          "Username chỉ được chứa chữ, số, và các ký tự đặc biệt: @, _"
                        );
                      }

                      if (value.length < 4) {
                        return Promise.reject(
                          "Username phải có ít nhất 4 ký tự!"
                        );
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
                hasFeedback
              >
                <Input placeholder="Nhập username" />
              </Form.Item>

              {/* Mật khẩu */}
              <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[
                  { required: true, message: "Vui lòng nhập mật khẩu!" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      const rules = [
                        { regex: /.{8,}/, message: "phải có ít nhất 8 ký tự!" },
                        {
                          regex: /[A-Z]/,
                          message: "phải chứa ít nhất 1 chữ hoa!",
                        },
                        {
                          regex: /[0-9]/,
                          message: "phải chứa ít nhất 1 chữ số!",
                        },
                        {
                          regex: /[!@#$%^&*(),.?":{}|<>]/,
                          message: "phải chứa ít nhất 1 ký tự đặc biệt!",
                        },
                        {
                          regex: /^\S*$/,
                          message: "không được chứa khoảng trắng!",
                        },
                      ];

                      for (const rule of rules) {
                        if (!rule.regex.test(value)) {
                          return Promise.reject(`Mật khẩu ${rule.message}`);
                        }
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
                hasFeedback
              >
                <Input.Password
                  placeholder="Nhập mật khẩu"
                  onKeyDown={(e) => e.key === "Enter" && formLogin.submit()}
                />
              </Form.Item>

              {/* Ngày sinh */}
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
                <DatePicker
                  size="large"
                  placeholder="Chọn ngày sinh"
                  format="DD/MM/YYYY"
                  style={{ width: "100%" }}
                />
              </Form.Item>

              {/* Số điện thoại */}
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
                <Input placeholder="Nhập số điện thoại" />
              </Form.Item>

              {/* Địa chỉ */}
              <Form.Item
                label="Địa chỉ"
                name="address"
                rules={[{ required: true, message: "Vui lòng nhập địa chỉ!" }]}
                hasFeedback
              >
                <Input placeholder="Nhập địa chỉ" />
              </Form.Item>

              {/* Buttons */}
              <Form.Item>
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isLoadingRegister}
                    style={{ flex: 1 }}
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
                    style={{ flex: 1 }}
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
