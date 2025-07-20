import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Popconfirm,
  message,
  Space,
  Row,
  Col,
  Select,
} from "antd";
import { PlusOutlined, EditOutlined, } from "@ant-design/icons";
import {
  fetchAllPosition,
  createPosition,
  updatePosition,
} from "../../../services/admin/admin.services";

const PositionManagement = () => {
  const [position, setPosition] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form] = Form.useForm();

  const loadPosition = async () => {
    setLoading(true);
    try {
      const res = await fetchAllPosition();
      if (res?.data) {
        setPosition(res.data);
      }
    } catch {
      message.error("Lỗi tải danh sách chức vụ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosition();
  }, []);

  const handleFinish = async (values) => {
    try {
      const payload = {
        name: values.name,
        description: values.description,
        status: values.status || "active",
      };

      if (selected) {
        await updatePosition(selected._id, payload);
        message.success("Cập nhật chức vụ thành công");
      } else {
        await createPosition(payload);
        message.success("Thêm chức vụ thành công");
      }

      setModalVisible(false);
      form.resetFields();
      setSelected(null);
      loadPosition();
    } catch (err) {
      console.error(err);
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 60,
    },
    {
      title: "Tên chức vụ",
      dataIndex: "name",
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
        <Space>
          <Button
        type="text"
        icon={<EditOutlined />}
        onClick={() => {
          form.setFieldsValue(record);
          setSelected(record);
          setModalVisible(true);
        }}
      />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>
        Quản lý chức vụ
      </h2>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col></Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setModalVisible(true);
              form.resetFields();
              setSelected(null);
            }}
          >
            Thêm chức vụ
          </Button>
        </Col>
      </Row>
      <Table
        dataSource={position}
        columns={columns}
        loading={loading}
        rowKey="_id"
      />

      <Modal
        title={selected ? "Cập nhật chức vụ" : "Thêm chức vụ"}
        open={modalVisible}
        footer={null}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
          setSelected(null);
        }}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="name"
            label="Tên chức vụ"
            rules={[{ required: true, message: "Nhập tên chức vụ" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item name="status" label="Trạng thái">
            <Select>
              <Select.Option value="active">Đang hoạt động</Select.Option>
              <Select.Option value="inactive">Ngưng hoạt động</Select.Option>
            </Select>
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

export default PositionManagement;
