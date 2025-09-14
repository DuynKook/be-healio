import { Button, Checkbox, Form, Input, Modal, notification } from "antd";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { doLoginAction } from "@redux/account/accountSlice";
import "./Login.css";
import HeaderLogin from "../../components/Layout/Header/Header.Login";
import { loginUser } from "../../services/auth.api";
import { forgotPassword } from "../../services/user.api";

const Login = () => {
  const [form] = Form.useForm();
  const [formLayMK] = Form.useForm();
  const [remember, setRemember] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDoiMK, setIsLoadingDoiMK] = useState(false);
  const [openQuenMK, setOpenQuenMK] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isUserAuthenticated = useSelector(
    (state) => state.account?.isUserAuthenticated
  );
  const user = useSelector((state) => state.account?.user);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (token && user) {
      const redirectMap = {
        BacSi: "/doctor",
        Admin: "/admin",
        TruongKhoa: "/truongkhoa",
        KyThuatVienXetNghiem: "/ktvxetnghiem",
        KeToan: "/ketoan",
        NhanVienNhaThuoc: "/nvnhathuoc",
        KyThuatVienChanDoanHinhAnh: "/ktvchandoanhinhanh",
        QuanLyNhanSu: "/quanlynhansu",
      };
      if (redirectMap[user.role]) {
        navigate(redirectMap[user.role], { replace: true });
      }
    }
  }, [navigate]);

  useEffect(() => {
    const remembered = localStorage.getItem("rememberedAccount");
    if (remembered) {
      const { username, password } = JSON.parse(remembered);
      form.setFieldsValue({ username, password, remember: true });
      setRemember(true);
      handleFormChange();
    }

    const handleKeyDown = (e) => e.key === "Enter" && form.submit();
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [form]);

  const handleLogin = async ({ username, password }) => {
    setIsLoading(true);
    try {
      const res = await loginUser(username, password);
      console.log("Login response:", res);
      const data = res?.data;

      if (!data || !data.user || !data.accessToken) {
        throw new Error(res?.message || "Thông tin không đúng");
      }

      const { user, accessToken: token } = data;

      if (remember) {
        localStorage.setItem(
          "rememberedAccount",
          JSON.stringify({ username, password })
        );
      } else {
        localStorage.removeItem("rememberedAccount");
      }

      dispatch(doLoginAction({ user, token }));
      localStorage.setItem(`access_token`, token);
      localStorage.setItem(`user`, JSON.stringify(user));
      form.resetFields();

      notification.success({
        message: "Đăng nhập thành công!",
        description: `Chào mừng ${user.fullName || "người dùng"}`,
        duration: 3,
      });

      const redirectMap = {
        BacSi: "/doctor",
        Admin: "/admin",
        TruongKhoa: "/truongkhoa",
        KyThuatVienXetNghiem: "/ktvxetnghiem",
        KeToan: "/ketoan",
        NhanVienNhaThuoc: "/nvnhathuoc",
        KyThuatVienChanDoanHinhAnh: "/ktvchandoanhinhanh",
        QuanLyNhanSu: "/quanlynhansu",
      };

      if (redirectMap[user.role]) {
        navigate(redirectMap[user.role]);
      } else {
        notification.warning({
          message: "Vai trò không hợp lệ",
          description: "Vui lòng liên hệ quản trị viên.",
        });
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message || // lấy message từ backend
        err?.message || // fallback từ throw Error
        "Đã có lỗi xảy ra"; // fallback cuối

      notification.error({
        message: "Đăng nhập thất bại",
        description: msg,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async ({ email }) => {
    if (!email) {
      return notification.error({ message: "Vui lòng nhập email!" });
    }
    setIsLoadingDoiMK(true);
    try {
      const res = await forgotPassword(email);
      notification.success({
        message: "Yêu cầu thành công",
        description: res.message,
      });
      setOpenQuenMK(false);
      formLayMK.resetFields();
    } catch (err) {
      notification.error({
        message: "Gửi yêu cầu thất bại",
        description: err?.response?.data?.message || err.message,
      });
    } finally {
      setIsLoadingDoiMK(false);
    }
  };

  useEffect(() => {
    handleFormChange(); // check lần đầu khi mount
  }, []);
  const handleFormChange = () => {
    const hasErrors = form.getFieldsError().some(({ errors }) => errors.length);
    const values = form.getFieldsValue(true);
    const allFilled = values.username && values.password;
    setIsFormValid(!hasErrors && allFilled);
  };

  return (
    <>
      <HeaderLogin />
      <div className="rts-register-area rts-section-gap bg_light-1">
        <div className="container">
          <div
            className="registration-wrapper-1"
            style={{
              maxWidth: 450,
              margin: "0 auto",
              background: "#fff",
              padding: 40,
              borderRadius: 12,
              boxShadow: "0 0 15px rgba(0,0,0,0.1)",
            }}
          >
            <h2
              style={{
                textAlign: "center",
                marginBottom: 30,
                color: "#2A95BF",
              }}
            >
              ĐĂNG NHẬP HỆ THỐNG
            </h2>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleLogin}
              onValuesChange={handleFormChange}
            >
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
              >
                <Input
                  size="large"
                  placeholder="Nhập username"
                  onChange={handleFormChange} // bắt nhập tay
                  onBlur={handleFormChange} // bắt khi chọn gợi ý xong
                  onInput={handleFormChange} // bắt autofill
                />
              </Form.Item>

              {/* <Form.Item
                name="username"
                label="Tên đăng nhập"
                rules={[
                  { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                ]}
              >
                <Input size="large" placeholder="Nhập username" />
              </Form.Item> */}

              {/* <Form.Item
                label="Mật khẩu"
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
                hasFeedback
              >
                <Input.Password
                  onKeyDown={(e) => e.key === "Enter" && formLogin.submit()}
                />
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
                  onKeyDown={(e) => e.key === "Enter" && form.submit()}
                  onChange={handleFormChange} // bắt nhập tay
                  onBlur={handleFormChange} // bắt khi chọn gợi ý xong
                  onInput={handleFormChange} // bắt autofill
                />
              </Form.Item>

              <Form.Item name="remember" valuePropName="checked">
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Checkbox
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  >
                    Ghi nhớ đăng nhập
                  </Checkbox>
                  <span
                    style={{
                      color: "#2A95BF",
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                    onClick={() => setOpenQuenMK(true)}
                  >
                    Quên mật khẩu?
                  </span>
                </div>
              </Form.Item>

              <Form.Item style={{ textAlign: "center" }}>
                <Button
                  loading={isLoading}
                  type="primary"
                  htmlType="submit"
                  size="large"
                  style={{
                    width: "100%",
                    height: 45,
                    background: "#2A95BF",
                    border: "none",
                  }}
                  disabled={!isFormValid || isLoading}
                >
                  ĐĂNG NHẬP
                </Button>
              </Form.Item>
            </Form>
          </div>
        </div>

        <Modal
          title={null}
          centered
          open={openQuenMK}
          onCancel={() => {
            setOpenQuenMK(false);
            formLayMK.resetFields();
          }}
          footer={null}
          width={500}
          className="custom-forgot-modal"
          maskClosable={false}
        >
          <div className="forgot-password-wrapper">
            <h2 className="forgot-title">🔐 Lấy lại mật khẩu</h2>
            <p className="forgot-subtitle">
              Vui lòng nhập email đã đăng ký để lấy lại mật khẩu.
            </p>
            <Form
              form={formLayMK}
              layout="vertical"
              onFinish={handleResetPassword}
            >
              <Form.Item
                label="Địa chỉ Email"
                name="email"
                rules={[
                  { required: true, message: "Vui lòng nhập email!" },
                  { type: "email", message: "Email không hợp lệ!" },
                ]}
              >
                <Input placeholder="nhapemail@example.com" />
              </Form.Item>
              <div className="forgot-form-actions">
                <Button
                  onClick={() => {
                    setOpenQuenMK(false);
                    formLayMK.resetFields();
                  }}
                >
                  Hủy
                </Button>
                <Button
                  type="primary"
                  loading={isLoadingDoiMK}
                  onClick={() => formLayMK.submit()}
                >
                  Gửi yêu cầu
                </Button>
              </div>
            </Form>
          </div>
        </Modal>
      </div>
    </>
  );
};

export default Login;
