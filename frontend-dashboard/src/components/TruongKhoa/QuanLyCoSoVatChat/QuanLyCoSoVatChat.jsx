// CoSoVatChatPage.jsx
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  message,
  Row,
  Col,
  Spin,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import {
  themCoSoVatChat,
  fetchDanhSachCoSoVatChat,
  cancelCoSoVatChat,
  updateThongTinCoSoVatChat,
} from "services/truongkhoa/truongkhoa.service";

const { Option } = Select;

const CoSoVatChatPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetchDanhSachCoSoVatChat();
      setData(res.data || []);
    } catch (err) {
      message.error("Không thể tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (record = null) => {
    setEditingItem(record);
    setModalVisible(true);
    form.setFieldsValue(record || {});
  };

  const handleDelete = async (id) => {
    try {
      await cancelCoSoVatChat(id);
      message.success("Đã hủy cơ sở vật chất thành công!");
      fetchData();
    } catch (error) {
      console.error("Lỗi khi hủy cơ sở vật chất:", error);
      message.error("Không thể hủy cơ sở vật chất!");
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        ...values,
      };

      let res;
      if (editingItem) {
        res = await updateThongTinCoSoVatChat(editingItem._id, payload);
        if (res.success) {
          message.success("Cập nhật cơ sở thành công!");
        } else {
          throw new Error(res.message || "Cập nhật thất bại!");
        }
      } else {
        res = await themCoSoVatChat(payload);
        if (res.success) {
          message.success("Thêm cơ sở thành công!");
        } else {
          throw new Error(res.message || "Thêm thất bại!");
        }
      }

      await fetchData();
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error("Lỗi khi lưu:", error);
      message.error(error.message || "Có lỗi xảy ra, vui lòng thử lại!");
    }
  };

  const loaiMap = {
    PHONG_KHAM: "Phòng khám",
    PHONG_XET_NGHIEM: "Phòng xét nghiệm",
    PHONG_MO: "Phòng mổ",
    GIUONG_BENH: "Giường bệnh",
    KHAC: "Khác",
  };

  const trangThaiMap = {
    DANG_HOAT_DONG: "Đang hoạt động",
    BAO_TRI: "Bảo trì",
    NGUNG_HOAT_DONG: "Ngừng hoạt động",
  };
  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: 80,
    },
    { title: "Tên cơ sở", dataIndex: "ten" },
    // { title: "Loại", dataIndex: "loai" },
    {
      title: "Loại",
      dataIndex: "loai",
      render: (value) => loaiMap[value] || value,
    },
    { title: "Vị trí", dataIndex: "viTri" },
    { title: "Mô tả", dataIndex: "moTa" },
    // { title: "Trạng thái", dataIndex: "trangThai" },
    {
      title: "Trạng thái",
      dataIndex: "trangThai",
      render: (value) => trangThaiMap[value] || value,
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openModal(record)} />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record._id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row>
        <Col
          span={12}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "left" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            DANH SÁCH CƠ SỞ VẬT CHẤT
          </span>
        </Col>

        <Col xs={12} style={{ display: "flex", justifyContent: "center" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => openModal()}
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              margin: "0 auto",
              width: "auto",
            }}
          >
            Thêm cơ sở
          </Button>
        </Col>
      </Row>

      <Spin spinning={loading}>
        <Table rowKey="_id" dataSource={data} columns={columns} />
      </Spin>

      <Modal
        open={modalVisible}
        title={editingItem ? "Chỉnh sửa cơ sở" : "Thêm cơ sở"}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="ten" label="Tên cơ sở" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="loai"
            label="Loại cơ sở"
            rules={[{ required: true }]}
          >
            <Select>
              <Option value="PHONG_KHAM">Phòng khám</Option>
              <Option value="PHONG_XET_NGHIEM">Phòng xét nghiệm</Option>
              <Option value="PHONG_MO">Phòng mổ</Option>
              <Option value="GIUONG_BENH">Giường bệnh</Option>
              <Option value="KHAC">Khác</Option>
            </Select>
          </Form.Item>
          <Form.Item name="viTri" label="Vị trí">
            <Input />
          </Form.Item>
          <Form.Item name="moTa" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="trangThai" label="Trạng thái">
            <Select>
              <Option value="DANG_HOAT_DONG">Đang hoạt động</Option>
              <Option value="BAO_TRI">Bảo trì</Option>
              <Option value="NGUNG_HOAT_DONG">Ngừng hoạt động</Option>
            </Select>
          </Form.Item>
        </Form>

        {/* Custom Footer */}
        <Row justify="end" gutter={10}>
          <Col>
            <Button onClick={() => setModalVisible(false)}>Hủy</Button>
          </Col>
          <Col>
            <Button type="primary" onClick={handleSubmit}>
              Lưu
            </Button>
          </Col>
        </Row>
      </Modal>
    </div>
  );
};

export default CoSoVatChatPage;
