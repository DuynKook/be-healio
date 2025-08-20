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

import {
  fetchDanhSachThietBi,
  themTrangThietBi,
  fetchDanhSachCoSoVatChat,
  updateThongTinTrangThietBi,
  cancelTrangThietBi,
} from "services/truongkhoa/truongkhoa.service";
import dayjs from "dayjs";
const { Option } = Select;

const TrangThietBiPage = () => {
  const [data, setData] = useState([]);
  const [coSoVatChatList, setCoSoVatChatList] = useState([]); // danh sách cơ sở vật chất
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
        console.log("Cơ sở vật chất:", res.data);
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
        ngayMua: record.ngayMua ? dayjs(record.ngayMua) : null,
        hanBaoHanh: record.hanBaoHanh ? dayjs(record.hanBaoHanh) : null,
        lanBaoTriGanNhat: record.lanBaoTriGanNhat
          ? dayjs(record.lanBaoTriGanNhat)
          : null,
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
        ngayMua: values.ngayMua ? values.ngayMua.format("YYYY-MM-DD") : null,
        hanBaoHanh: values.hanBaoHanh
          ? values.hanBaoHanh.format("YYYY-MM-DD")
          : null,
        lanBaoTriGanNhat: values.lanBaoTriGanNhat
          ? values.lanBaoTriGanNhat.format("YYYY-MM-DD")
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
      message.error(error.message || "Thêm thiết bị thất bại, vui lòng kiểm tra lại thông tin nhập vào");
    }
  };

  const trangThaiMap = {
    SAN_SANG: "Sẵn sàng",
    DANG_SU_DUNG: "Đang sử dụng",
    BAO_TRI: "Bảo trì",
    HU_HONG: "Hư hỏng",
  };

  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      render: (_, __, index) => index + 1, // lấy số thứ tự
    },
    { title: "Mã thiết bị", dataIndex: "maThietBi" },
    { title: "Tên thiết bị", dataIndex: "ten" },
    { title: "Loại", dataIndex: "loai" },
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
            DANH SÁCH THIẾT BỊ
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
            Thêm thiết bị
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="id"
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
            {/* Cột trái - Thông tin cơ bản */}
            <Col span={12}>
              <Form.Item
                name="maThietBi"
                label="Mã thiết bị"
                rules={[
                  { required: true, message: "Vui lòng nhập mã thiết bị" },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item
                name="ten"
                label="Tên thiết bị"
                rules={[
                  { required: true, message: "Vui lòng nhập tên thiết bị" },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item name="loai" label="Loại thiết bị">
                <Input />
              </Form.Item>
              <Form.Item name="trangThai" label="Trạng thái">
                <Select>
                  <Option value="SAN_SANG">Sẵn sàng</Option>
                  <Option value="DANG_SU_DUNG">Đang sử dụng</Option>
                  <Option value="BAO_TRI">Bảo trì</Option>
                  <Option value="HU_HONG">Hư hỏng</Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="coSoVatChat"
                label="Cơ sở vật chất"
                rules={[{ required: true, message: "Vui lòng chọn cơ sở" }]}
              >
                <Select placeholder="Chọn cơ sở">
                  {coSoVatChatList.map((cs) => (
                    <Option key={cs._id} value={cs._id}>
                      {cs.ten} - {cs.viTri}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Cột phải - Thông tin bảo trì */}
            <Col span={12}>
              <Form.Item name="ngayMua" label="Ngày mua">
                <DatePicker
                  format="YYYY-MM-DD"
                  style={{ width: "100%" }}
                  placeholder="Chọn ngày mua"
                />
              </Form.Item>

              <Form.Item name="hanBaoHanh" label="Hạn bảo hành">
                <DatePicker
                  format="YYYY-MM-DD"
                  style={{ width: "100%" }}
                  placeholder="Chọn hạn bảo hành"
                />
              </Form.Item>

              <Form.Item name="lanBaoTriGanNhat" label="Lần bảo trì gần nhất">
                <DatePicker
                  format="YYYY-MM-DD"
                  style={{ width: "100%" }}
                  placeholder="Chọn lần bảo trì gần nhất"
                />
              </Form.Item>

              <Form.Item name="moTa" label="Mô tả">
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

export default TrangThietBiPage;
