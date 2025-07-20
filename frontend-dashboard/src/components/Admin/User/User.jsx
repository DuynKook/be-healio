import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Upload,
  Select,
  message,
  Row,
  Col,
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  EditOutlined,
} from "@ant-design/icons";
import {
  fetchAllUser,
//   createUser,
//   updateUser,
  callUploadImg,
} from "../../../services/admin/admin.services";

const UserManagement = () => {
  const [listUsers, setListUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [selectedUser, setSelectedUser] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetchAllUser();
      if (res?.data) setListUsers(res.data);
    } catch (err) {
      message.error("Lỗi khi tải danh sách người dùng!");
    } finally {
      setLoading(false);
    }
  };

  const beforeUpload = (file) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) message.error("Chỉ được tải ảnh JPG/PNG!");
    return isJpgOrPng;
  };

  const handleUploadFileImage = async ({ file }) => {
    setLoading(true);
    try {
      const res = await callUploadImg(file);
      const result = res.data;

      if (result?.status === "success") {
        const fileName = result.path;
        const fullUrl = `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${fileName}`;

        setFileName(fileName);
        setImageUrl(fullUrl);
        setFileList([
          {
            uid: "-1",
            name: file.name,
            status: "done",
            url: fullUrl,
          },
        ]);
        message.success("Tải ảnh thành công!");
      } else {
        throw new Error(result?.error || "Tải ảnh thất bại!");
      }
    } catch (error) {
      console.error("Upload error:", error);
      message.error("Lỗi khi tải ảnh!");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFile = () => {
    setFileList([]);
    setImageUrl("");
    setFileName("");
    message.success("Đã xóa ảnh");
  };

  const handleFinish = async (values) => {
    try {
      const payload = {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        roleId: values.role,
        avatar: fileName || selectedUser?.avatar || "",
      };

      if (selectedUser) {
        await updateUser(selectedUser._id, payload);
        message.success("Cập nhật người dùng thành công!");
      } else {
        await createUser(payload);
        message.success("Thêm người dùng thành công!");
      }

      setModalVisible(false);
      resetForm();
      fetchUsers();
    } catch (err) {
      console.error(err);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleEdit = (record) => {
    setSelectedUser(record);
    form.setFieldsValue({
      fullName: record.fullName,
      email: record.email,
      phone: record.phone,
      role: record.roleId?.roleName,
    });

    if (record.avatar) {
      const fullUrl = `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${record.avatar}`;
      setFileList([
        {
          uid: "-1",
          name: record.avatar,
          status: "done",
          url: fullUrl,
        },
      ]);
      setImageUrl(fullUrl);
      setFileName(record.avatar);
    }

    setModalVisible(true);
  };

  const resetForm = () => {
    form.resetFields();
    setSelectedUser(null);
    setFileList([]);
    setImageUrl("");
    setFileName("");
  };

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 60,
    },
    {
      title: "Tên",
      dataIndex: "fullName",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "SĐT",
      dataIndex: "phone",
    },
    {
      title: "Vai trò",
      dataIndex: ["roleId", "roleName"],
    },
    {
      title: "Ảnh đại diện",
      dataIndex: "avatar",
      render: (text) => (
        <img
          src={`${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${text}`}
          alt="avatar"
          style={{ width: 60, height: 60, objectFit: "cover" }}
        />
      ),
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 24, fontWeight: 600 }}>Quản lý người dùng</h2>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col></Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setModalVisible(true);
              resetForm();
            }}
          >
            Thêm người dùng
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="_id"
        dataSource={listUsers}
        columns={columns}
        loading={loading}
        pagination={false}
      />

      <Modal
        title={selectedUser ? "Cập nhật người dùng" : "Thêm người dùng"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          resetForm();
        }}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            label="Họ tên"
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[{ type: "email", required: true, message: "Email không hợp lệ!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[{ required: true, message: "Vui lòng nhập số điện thoại!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Vai trò"
            name="role"
            rules={[{ required: true, message: "Vui lòng chọn vai trò!" }]}
          >
            <Select placeholder="Chọn vai trò">
              <Select.Option value="ADMIN">Admin</Select.Option>
              <Select.Option value="DOCTOR">Bác sĩ</Select.Option>
              <Select.Option value="PATIENT">Bệnh nhân</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item label="Ảnh đại diện">
            <Upload
              name="avatar"
              listType="picture-card"
              maxCount={1}
              fileList={fileList}
              customRequest={handleUploadFileImage}
              beforeUpload={beforeUpload}
              onRemove={handleRemoveFile}
              showUploadList={{ showRemoveIcon: true }}
            >
              {fileList.length >= 1 ? null : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Tải ảnh</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item>
            <div style={{ display: "flex", justifyContent: "center" }}>
                          <div
                            style={{
                              display: "flex",
                              gap: 20,
                              minWidth: 400,
                              justifyContent: "space-between",
                            }}
                          >
                            <Button type="primary" htmlType="submit">
                              Lưu
                            </Button>
                            <Button onClick={() => setModalVisible(false)}>Hủy</Button>
                          </div>
                        </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;