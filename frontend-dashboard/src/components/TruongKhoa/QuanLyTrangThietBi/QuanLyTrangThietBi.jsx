// TrangThietBiPage.js
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Space,
  message,
  Row,
  Col,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";

import dayjs from "dayjs";
import {
  cancelTrangThietBi,
  fetchDanhSachThietBi,
  themTrangThietBi,
  updateThongTinTrangThietBi,
} from "../../../services/medicalEquipment.api";
import { fetchDanhSachCoSoVatChat } from "../../../services/facility.api";

const { Option } = Select;

const TrangThietBiPage = () => {
  const [data, setData] = useState([]);
  const [coSoVatChatList, setCoSoVatChatList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  const fetchTrangThietBiList = async () => {
    setLoading(true);
    try {
      const res = await fetchDanhSachThietBi();
      setData(res.data);
    } catch (error) {
      console.error("Error fetching devices:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrangThietBiList();
  }, []);

  useEffect(() => {
    const fetchCoSo = async () => {
      try {
        const res = await fetchDanhSachCoSoVatChat();
        console.log("Fetched cơ sở vật chất:", res);
        setCoSoVatChatList(res.data || []);
      } catch (error) {
        console.error("Error fetching cơ sở vật chất:", error);
      }
    };
    fetchCoSo();
  }, []);

  const openModal = (record = null) => {
    setEditingItem(record);
    setModalVisible(true);

    if (record) {
      form.setFieldsValue({
        ...record,
        purchaseDate: record.purchaseDate ? dayjs(record.purchaseDate) : null,
        warrantyExpiry: record.warrantyExpiry
          ? dayjs(record.warrantyExpiry)
          : null,
        lastMaintenance: record.lastMaintenance
          ? dayjs(record.lastMaintenance)
          : null,
        facility: record.facility?._id || record.facility,
      });
    } else {
      form.resetFields();
    }
  };

  const handleDelete = async (id) => {
    try {
      await cancelTrangThietBi(id);
      message.success("Đã hủy thiết bị thành công!");
      fetchTrangThietBiList();
    } catch (error) {
      console.error("Lỗi khi hủy thiết bị:", error);
      message.error("Không thể hủy thiết bị!");
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload = {
        ...values,
        purchaseDate: values.purchaseDate
          ? values.purchaseDate.format("YYYY-MM-DD")
          : null,
        warrantyExpiry: values.warrantyExpiry
          ? values.warrantyExpiry.format("YYYY-MM-DD")
          : null,
        lastMaintenance: values.lastMaintenance
          ? values.lastMaintenance.format("YYYY-MM-DD")
          : null,
      };

      let res;
      if (editingItem) {
        res = await updateThongTinTrangThietBi(editingItem._id, payload);
        if (res.success) {
          message.success("Cập nhật thiết bị thành công!");
        } else {
          throw new Error(res.message || "Cập nhật thất bại!");
        }
      } else {
        res = await themTrangThietBi(payload);
        if (res.success) {
          message.success("Thêm thiết bị thành công!");
        } else {
          throw new Error(res.message || "Thêm thất bại!");
        }
      }
      fetchTrangThietBiList();
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error("Lỗi khi lưu:", error);
      message.error(
        error.message || "Thao tác thất bại, vui lòng kiểm tra lại"
      );
    }
  };

  const statusMap = {
    AVAILABLE: "Sẵn sàng",
    IN_USE: "Đang sử dụng",
    MAINTENANCE: "Bảo trì",
    BROKEN: "Hư hỏng",
  };

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
    },
    { title: "Mã thiết bị", dataIndex: "equipmentCode" },
    { title: "Tên thiết bị", dataIndex: "name" },
    { title: "Loại", dataIndex: "type" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (value) => statusMap[value] || value,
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
        <Col span={12} style={{ padding: "10px 0 30px", fontSize: 20 }}>
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            DANH SÁCH THIẾT BỊ
          </span>
        </Col>
        <Col span={12} style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => openModal()}
            style={{ width: "auto" }}
          >
            Thêm thiết bị
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="_id"
        dataSource={data}
        columns={columns}
        loading={loading}
      />

      <Modal
        open={modalVisible}
        title={editingItem ? "Chỉnh sửa thiết bị" : "Thêm thiết bị"}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="equipmentCode"
                label="Mã thiết bị"
                rules={[
                  { required: true, message: "Vui lòng nhập mã thiết bị" },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="name"
                label="Tên thiết bị"
                rules={[
                  { required: true, message: "Vui lòng nhập tên thiết bị" },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item name="type" label="Loại thiết bị">
                <Input />
              </Form.Item>
              <Form.Item name="status" label="Trạng thái">
                <Select>
                  <Option value="AVAILABLE">Sẵn sàng</Option>
                  <Option value="IN_USE">Đang sử dụng</Option>
                  <Option value="MAINTENANCE">Bảo trì</Option>
                  <Option value="BROKEN">Hư hỏng</Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="facility"
                label="Cơ sở vật chất"
                rules={[{ required: true, message: "Vui lòng chọn cơ sở" }]}
              >
                <Select placeholder="Chọn cơ sở">
                  {coSoVatChatList.map((cs) => (
                    <Option key={cs._id} value={cs._id}>
                      {cs.name} - {cs.location}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="purchaseDate" label="Ngày mua">
                <DatePicker format="YYYY-MM-DD" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="warrantyExpiry" label="Hạn bảo hành">
                <DatePicker format="YYYY-MM-DD" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="lastMaintenance" label="Lần bảo trì gần nhất">
                <DatePicker format="YYYY-MM-DD" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="description" label="Mô tả">
                <Input.TextArea
                  rows={4}
                  placeholder="Nhập mô tả chi tiết"
                  maxLength={500}
                  showCount
                  autoSize={{ minRows: 3, maxRows: 6 }}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>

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

export default TrangThietBiPage;
