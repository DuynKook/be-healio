import { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Upload, message, Row, Col } from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  EditOutlined,
} from "@ant-design/icons";
import {
  fetchAllDepartment,
  createDepartment,
  updateDepartment,
  callUploadImg,
} from "../../../services/admin/admin.services";

const DepartmentManagement = () => {
  const [listChuyenKhoa, setListChuyenKhoa] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [selectedChuyenKhoa, setSelectedChuyenKhoa] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState(""); // ✅ Bổ sung

  useEffect(() => {
    fetchChuyenKhoa();
  }, []);

  const fetchChuyenKhoa = async () => {
    setLoading(true);
    try {
      const res = await fetchAllDepartment();
      if (res?.data) setListChuyenKhoa(res.data);
    } catch (err) {
      message.error("Lỗi khi tải danh sách chuyên khoa!");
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
      name: values.name,
      image: fileName || selectedChuyenKhoa?.image || "",
      description: values.description,
    };

    if (selectedChuyenKhoa) {
      await updateDepartment(selectedChuyenKhoa._id, payload);
      message.success("Cập nhật chuyên khoa thành công!");
    } else {
      await createDepartment(payload);
      message.success("Thêm chuyên khoa thành công!");
    }

    setModalVisible(false);
    resetForm();
    fetchChuyenKhoa();
  } catch (err) {
    console.error(err);
    message.error("Có lỗi xảy ra!");
  }
};


  const handleEdit = (record) => {
    setSelectedChuyenKhoa(record);
    form.setFieldsValue(record);

    if (record.image) {
      const fullUrl = `${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${record.image}`;
      setFileList([
        {
          uid: "-1",
          name: record.image,
          status: "done",
          url: fullUrl,
        },
      ]);
      setImageUrl(fullUrl);
      setFileName(record.image);
    }

    setModalVisible(true);
  };

  const resetForm = () => {
    form.resetFields();
    setSelectedChuyenKhoa(null);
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
      title: "Tên chuyên khoa",
      dataIndex: "name",
    },
    {
      title: "Hình ảnh",
      dataIndex: "image",
      render: (text) => (
        <img
          src={`${import.meta.env.VITE_BACKEND_URL}/public/images/upload/${text}`}
          alt="img"
          style={{ width: 60, height: 60, objectFit: "cover" }}
        />
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 24, fontWeight: 600 }}>Quản lý chuyên khoa</h2>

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
            Thêm chuyên khoa
            </Button>
        </Col>
      </Row>

      <Table
        rowKey="_id"
        dataSource={listChuyenKhoa}
        columns={columns}
        loading={loading}
        pagination={false}
      />

      <Modal
        title={selectedChuyenKhoa ? "Cập nhật chuyên khoa" : "Thêm chuyên khoa"}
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
            label="Tên chuyên khoa"
            name="name"
            rules={[{ required: true, message: "Vui lòng nhập tên chuyên khoa!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Mô tả" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item label="Hình ảnh">
            <Upload
              name="logo"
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
                <Button
                  onClick={() => {
                    setModalVisible(false);
                    form.resetFields();
                    setFileList([]);
                    setImageUrl("");
                  }}
                >
                  Hủy
                </Button>
              </div>
            </div>

          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;
