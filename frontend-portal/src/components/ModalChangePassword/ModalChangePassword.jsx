import { LoadingOutlined } from "@ant-design/icons";
import {
  Button,
  Col,
  Divider,
  Form,
  Input,
  message,
  notification,
  Row,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getUserById,
  changeUserPassword,
} from "services/auth.user/user.auth.services";
import { useNavigate } from "react-router-dom";
import { doLogoutAction } from "@redux/account/accountSlice";
import bcrypt from "bcryptjs-react";
import { FaSave } from "react-icons/fa";

const { Title } = Typography;

const ChangePasswordForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [dataAccKH, setDataAccKH] = useState(null);
  const acc = useSelector((state) => state.account.user);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPatient = async () => {
      if (acc?._id) {
        const res = await getUserById(acc._id);
        if (res?.data) setDataAccKH(res.data);
      }
    };
    fetchPatient();
  }, [acc]);

  useEffect(() => {
    if (dataAccKH) {
      form.setFieldsValue({
        idUser: dataAccKH._id,
        newUsername: dataAccKH.username,
      });
    }
    return () => form.resetFields();
  }, [dataAccKH]);


  const onFinishDoiMK = async (values) => {
    const { idUser, oldPassword, newPassword, confirmNewPassword, newUsername } = values;
    console.log("Form values:", values);
    if (newPassword !== confirmNewPassword) {
      return notification.error({
        message: "Lỗi xác nhận mật khẩu",
        description: "Mật khẩu mới và xác nhận không khớp!",
      });
    }

    if (!dataAccKH) {
      return notification.error({
        message: "Lỗi dữ liệu",
        description: "Không tìm thấy thông tin tài khoản!",
      });
    }
    // const isSameAsOld = bcrypt.compareSync(newPassword, dataAccKH.password);
    // if (isSameAsOld) {
    //   return notification.error({
    //     message: "Lỗi mật khẩu",
    //     description: "Mật khẩu mới không được trùng với mật khẩu cũ!",
    //   });
    // }
    try {
      const res = await changeUserPassword(idUser, oldPassword, newPassword, newUsername);
      if (res?.success || res.status === 200) {
        message.success("Đổi mật khẩu thành công!");
        dispatch(doLogoutAction());
        navigate("/login");
      } else {
        notification.error({
          message: "Đổi mật khẩu thất bại",
          description: res.message || "Vui lòng thử lại.",
        });
      }
    } catch (err) {
      notification.error({
        message: "Lỗi hệ thống",
        description: err?.message || "Không thể kết nối máy chủ.",
      });
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 32 }}>
      <Title level={3} style={{ textAlign: "center" }}>
        ĐỔI MẬT KHẨU
      </Title>
      <Divider />
      <Form form={form} layout="vertical" onFinish={onFinishDoiMK}>
        <Row gutter={[20, 10]}>
          <Form.Item name="idUser" hidden>
            <Input hidden />
          </Form.Item>

          <Col span={12}>
            <Form.Item
                  label="Tên đăng nhập mới"
                  name="newUsername"
                  rules={[
                    { required: true, message: "Vui lòng nhập tên đăng nhập!" },
                    { min: 6, message: "Tối thiểu 6 ký tự." },
                  ]}
                  hasFeedback
                >
                  <Input placeholder="Tên đăng nhập mới" />
                </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Mật khẩu cũ"
              name="oldPassword"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu cũ!" }]}
              hasFeedback
            >
              <Input.Password placeholder="Nhập mật khẩu cũ" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
                  label="Mật khẩu mới"
                  name="newPassword"
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu mới!" },
                    { min: 6, message: "Tối thiểu 6 ký tự." },
                  ]}
                  hasFeedback
                >
                  <Input.Password placeholder="Mật khẩu mới" />
                </Form.Item>
          </Col>

          <Col span={12}>
                <Form.Item
                  label="Xác nhận mật khẩu mới"
                  name="confirmNewPassword"
                  dependencies={["newPassword"]}
                  hasFeedback
                  rules={[
                    { required: true, message: "Vui lòng xác nhận mật khẩu!" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("newPassword") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject("Mật khẩu xác nhận không khớp!");
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder="Xác nhận mật khẩu mới" />
                </Form.Item>
          </Col>

          <Col span={24} style={{ textAlign: "center" }}>
            <Button
              onClick={() => form.submit()}
              type="primary"
              size="large"
              icon={<FaSave size={25} />}
              style={{ width: "200px", height: "50px", background: "#2A95BF" }}
            >
              Đổi mật khẩu
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default ChangePasswordForm;
