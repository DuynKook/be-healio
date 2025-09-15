import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import {
  Button,
  Col,
  Divider,
  Form,
  Input,
  message,
  Modal,
  notification,
  Radio,
  Row,
  Upload,
  DatePicker,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { useNavigate } from "react-router-dom";
import { FaSave } from "react-icons/fa";
import { doUpdateAccountAction } from "@redux/account/accountSlice";
// import "./style.css";
import dayjs from "dayjs";
import { getUserById, updateUserInfo } from "../../services/user.api";
import { uploadFile } from "../../services/chatbox/api.chat";

const { Title } = Typography;

const PatientUpdate = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [dataAccKH, setDataAccKH] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [isSubmit, setIsSubmit] = useState(false);
  const [genderPatient, setGenderPatient] = useState(null);

  const user = useSelector((state) => state.account.user);

  useEffect(() => {
    fetchOneAcc(user._id);
    console.log("Fetching patient info for user:", user._id);
  }, [user]);

  const fetchOneAcc = async (maBenhNhan) => {
    try {
      const res = await getUserById(maBenhNhan);
      console.log("Fetched patient info:", res);
      if (res?.data) {
        setDataAccKH(res.data);
        console.log("Patient data:", res.data);
      }
    } catch (error) {
      console.error("Error fetching patient info:", error);
    }
  };

  const convertGender = (genderValue) => {
    if (genderValue === true || genderValue === "1") return "1"; // Nam
    if (genderValue === false || genderValue === "0") return "0"; // Nữ
    return "2"; // Khác
  };

  useEffect(() => {
    if (dataAccKH && dataAccKH._id) {
      console.log("Patient data:", dataAccKH);
      const gender = convertGender(dataAccKH.gender);
      if (dataAccKH.avatar) {
        const imageUrl = `${
          import.meta.env.VITE_BACKEND_URL
        }/public/images/upload/${dataAccKH.avatar}`;
        setImageUrl(imageUrl);
        setFileList([
          {
            uid: "-1",
            name: dataAccKH.avatar,
            status: "done",
            url: imageUrl,
          },
        ]);
      }
      setTimeout(() => {
        form.setFieldsValue({
          fullName: dataAccKH.fullName,
          gender,
          phoneNumber: dataAccKH.phone,
          email: dataAccKH.email || "",
          address: dataAccKH.address || "",
          image: dataAccKH.avatar || "",
          dateOfBirth: dataAccKH.dateOfBirth
            ? dayjs(dataAccKH.dateOfBirth)
            : null,
        });
        setGenderPatient(gender);
        console.log("giá trị được set trong form", form.getFieldsValue());
      }, 100);
    }
  }, [dataAccKH, form]);

  const handleUploadFileImage = async ({ file }) => {
    setLoading(true);
    try {
      const res = await uploadFile(file);
      const result = res.data;
      console.log("Upload result:", result);

      if (result?.status === "success") {
        const fileName = result.path;
        const imageUrl = `${
          import.meta.env.VITE_BACKEND_URL
        }/public/images/upload/${fileName}`;

        setFileName(fileName);
        setImageUrl(imageUrl);
        setFileList([
          {
            uid: "-1",
            name: file.name,
            status: "done",
            url: imageUrl,
          },
        ]);

        message.success("Tải ảnh lên thành công!");
      } else {
        throw new Error(result?.error || "Tải ảnh thất bại!");
      }
    } catch (error) {
      console.error("Upload error:", error);
      message.error(error.message || "Lỗi khi tải ảnh lên!");
    } finally {
      setLoading(false);
    }
  };

  const beforeUpload = (file) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("Bạn chỉ có thể tải lên hình ảnh JPG/PNG!");
    }
    return isJpgOrPng;
  };

  const handleRemoveFile = (file) => {
    setFileList([]);
    setImageUrl("");
    message.success(`${file.name} đã được xóa`);
  };

  const handleUpdateBenhNhan = async (values) => {
    if (!imageUrl) {
      notification.error({
        message: "Thiếu hình ảnh",
        description: "Vui lòng tải ảnh đại diện",
      });
      return;
    }

    const hinhAnh = imageUrl.split("/").pop();
    console.log("Hình ảnh sau khi tách:", hinhAnh);
    setIsSubmit(true);

    try {
      const res = await updateUserInfo({
        id: user._id,
        fullName: values.fullName,
        gender:
          values.gender === "1"
            ? true
            : values.gender === "0"
            ? false
            : undefined,
        phone: values.phoneNumber,
        email: values.email,
        address: values.address,
        avatar: fileName || dataAccKH?.avatar || "",
        dateOfBirth: values.dateOfBirth
          ? values.dateOfBirth.format("YYYY-MM-DD")
          : null,
      });

      if (res.status) {
        message.success(res.message || "Cập nhật thành công!");
        dispatch(
          doUpdateAccountAction({
            fullName: values.fullName,
            avatar: fileName, // fileName được set từ kết quả upload
            gender:
              values.gender === "1"
                ? true
                : values.gender === "0"
                ? false
                : undefined,
            email: values.email,
            address: values.address,
            phone: values.phoneNumber,
          })
        );

        fetchOneAcc(user._id);
      } else {
        notification.error({ message: "Lỗi", description: res.error });
      }
    } catch (err) {
      console.error(err);
      notification.error({
        message: "Lỗi hệ thống",
        description: "Cập nhật thất bại.",
      });
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 32 }}>
      <Title level={3} style={{ textAlign: "center" }}>
        THÔNG TIN CÁ NHÂN
      </Title>
      <Divider />
      <Form
        form={form}
        name="benhnhan"
        layout="vertical"
        onFinish={handleUpdateBenhNhan}
      >
        <Row gutter={[16, 24]}>
          {/* Họ tên */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Họ và tên</b>
          </Col>
          <Col span={16}>
            <Form.Item
              name="fullName"
              rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
              hasFeedback
            >
              <Input placeholder="Nhập họ tên..." />
            </Form.Item>
          </Col>

          {/* Số điện thoại */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Số điện thoại</b>
          </Col>
          <Col span={16}>
            <Form.Item
              name="phoneNumber"
              rules={[
                { required: true, message: "Vui lòng nhập số điện thoại!" },
              ]}
              hasFeedback
            >
              <Input placeholder="Nhập số điện thoại..." />
            </Form.Item>
          </Col>

          {/* Ngày sinh */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Ngày sinh</b>
          </Col>
          <Col span={16}>
            <Form.Item
              name="dateOfBirth"
              rules={[{ required: true, message: "Vui lòng chọn ngày sinh!" }]}
              hasFeedback
            >
              <DatePicker
                style={{ width: "100%" }}
                format="DD/MM/YYYY"
                placeholder="Chọn ngày sinh"
              />
            </Form.Item>
          </Col>
          {/* Giới tính */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Giới tính</b>
          </Col>
          <Col span={16}>
            <Form.Item name="gender" hasFeedback>
              <Radio.Group onChange={(e) => setGenderPatient(e.target.value)}>
                <Radio value="1">Nam</Radio>
                <Radio value="0">Nữ</Radio>
                <Radio value="2">Khác</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>

          {/* Email */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Email</b>
          </Col>
          <Col span={16}>
            <Form.Item
              name="email"
              rules={[{ required: true, message: "Vui lòng nhập email!" }]}
              hasFeedback
            >
              <Input type="email" placeholder="Nhập email..." />
            </Form.Item>
          </Col>

          {/* Địa chỉ */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Địa chỉ liên hệ</b>
          </Col>
          <Col span={16}>
            <Form.Item
              name="address"
              rules={[{ required: true, message: "Vui lòng nhập địa chỉ!" }]}
              hasFeedback
            >
              <Input placeholder="Nhập địa chỉ..." />
            </Form.Item>
          </Col>

          {/* Ảnh đại diện */}
          <Col span={8}>
            <b style={{ fontSize: "16px" }}>Ảnh đại diện</b>
          </Col>
          <Col span={16}>
            <Form.Item name="image" hasFeedback>
              <Upload
                listType="picture-card"
                maxCount={1}
                customRequest={handleUploadFileImage}
                beforeUpload={beforeUpload}
                onRemove={handleRemoveFile}
                fileList={fileList}
              >
                {fileList.length >= 1 ? null : (
                  <div>
                    {loading ? <LoadingOutlined /> : <PlusOutlined />}
                    <div style={{ marginTop: 8 }}>Upload</div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          </Col>

          {/* Nút lưu */}
          <Col span={24} style={{ textAlign: "center", marginTop: 24 }}>
            <Button
              type="primary"
              size="large"
              htmlType="submit"
              icon={<FaSave size={20} />}
              style={{
                width: "200px",
                height: "50px",
                backgroundColor: "#2A95BF",
                borderRadius: "8px",
              }}
            >
              Cập nhật
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default PatientUpdate;
