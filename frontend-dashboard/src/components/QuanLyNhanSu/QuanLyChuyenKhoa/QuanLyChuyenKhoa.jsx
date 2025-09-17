import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Upload,
  message,
  Row,
  Col,
  Tooltip,
  Tag,
  Space
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import {
  createDepartment,
  deleteDepartment,
  fetchAllDepartments,
  updateDepartment,
} from "../../../services/medicalSpecialty.api";
import { uploadFile } from "../../../services/upload.api";

const { Option } = Select;

const DepartmentManagement = () => {
  const [listChuyenKhoa, setListChuyenKhoa] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [selectedChuyenKhoa, setSelectedChuyenKhoa] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [imageUrl, setImageUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchChuyenKhoa();
  }, []);

  const sortByStatus = (users) => {
    return [...users].sort((a, b) => {
      if (a.status === b.status) return 0;
      if (a.status === "inactive") return 1;
      if (b.status === "inactive") return -1;
      return 0;
    });
  };

  const fetchChuyenKhoa = async () => {
    setLoading(true);
    try {
      const res = await fetchAllDepartments();
      if (res?.data) {
        const sortedByCreatedAt = [...res.data].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        const sorted = sortByStatus(sortedByCreatedAt);
        setListChuyenKhoa(sorted);
      }
    } catch (err) {
      message.error("Lỗi khi tải danh sách chuyên khoa!");
    } finally {
      setLoading(false);
    }
  };

  //Lọc dữ liệu trước khi render Table
  const filteredDepartments = listChuyenKhoa.filter((item) => {
    const matchSearch = item.name
      .toLowerCase()
      .includes(searchText.toLowerCase());
    const matchStatus =
      filterStatus === "all" ? true : item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const beforeUpload = (file) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) message.error("Chỉ được tải ảnh JPG/PNG!");
    return isJpgOrPng;
  };

  const handleUploadFileImage = async ({ file }) => {
    setLoading(true);
    try {
      const res = await uploadFile(file);
      const result = res.data;

      if (result?.status === "success") {
        const fileName = result.path;
        const fullUrl = `${
          import.meta.env.VITE_BACKEND_URL
        }/public/images/upload/${fileName}`;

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
        status: values.status || selectedChuyenKhoa?.status || "active",
      };

      if (selectedChuyenKhoa) {
        await updateDepartment(selectedChuyenKhoa._id, payload);
        message.success("Cập nhật chuyên khoa thành công!");
        fetchChuyenKhoa(); 
      } else {
        const res = await createDepartment(payload);
        message.success("Thêm chuyên khoa thành công!");
        if (res?.data) {
          setListChuyenKhoa((prev) => [res.data, ...prev]);
        } else {
          fetchChuyenKhoa(); 
        }
      }

      setModalVisible(false);
      resetForm();
    } catch (err) {
      console.error(err);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleEdit = (record) => {
    setSelectedChuyenKhoa(record);
    form.setFieldsValue(record);

    if (record.image) {
      const fullUrl = `${
        import.meta.env.VITE_BACKEND_URL
      }/public/images/upload/${record.image}`;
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

  const handleDelete = (id) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await deleteDepartment(deleteId);
      if (res?.message) {
        message.success(res.message);
        fetchChuyenKhoa();
      } else {
        message.error("Xóa thất bại!");
      }
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || "Xóa thất bại!");
    } finally {
      setDeleteModalVisible(false);
      setDeleteId(null);
    }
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
      align: "center",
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
          src={`${
            import.meta.env.VITE_BACKEND_URL
          }/public/images/upload/${text}`}
          alt="img"
          style={{ width: 60, height: 60, objectFit: "cover" }}
        />
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      width: 350,
      render: (text) => (
        <div
          style={{
            maxWidth: 350,
            display: "-webkit-box",
            WebkitLineClamp: 5,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "normal",
          }}
          dangerouslySetInnerHTML={{ __html: text }}
        />
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      align: "center",
      render: (status) => {
        const isactive = status === "active" || status === 1;
        return (
          <Tag color={isactive ? "green" : "red"}>
            {isactive ? "Đang hoạt động" : "Ngưng hoạt động"}
          </Tag>
        );
      },
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <>
          <Tooltip title="Chỉnh sửa chuyên khoa">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa chuyên khoa">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record._id)}
            />
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          padding: "10px 0 20px",
          fontSize: "24px",
          textAlign: "center",
        }}
      >
        <span style={{ fontWeight: "550", color: "#2A95BF" }}>
          QUẢN LÝ CHUYÊN KHOA
        </span>
      </div>

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Space size={12}>
            <Input
              placeholder="Tìm kiếm chuyên khoa..."
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 250, height: 40 }}
            />
            <Select
              value={filterStatus}
              style={{ width: 200, height: 40 }}
              onChange={(value) => setFilterStatus(value)}
            >
              <Option value="all">Tất cả trạng thái</Option>
              <Option value="active">Đang hoạt động</Option>
              <Option value="inactive">Ngưng hoạt động</Option>
            </Select>
          </Space>
        </Col>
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
        dataSource={filteredDepartments}
        columns={columns}
        loading={loading}
        pagination={{
          pageSize: 5,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
          showTotal: (total, range) =>
            `${range[0]} - ${range[1]} trong ${total} chuyên khoa`,
        }}
        style={{ tableLayout: "auto" }}
      />

      <Modal
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            {selectedChuyenKhoa ? "CẬP NHẬT CHUYÊN KHOA" : "THÊM CHUYÊN KHOA"}
          </div>
        }
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          resetForm();
        }}
        footer={null}
        width={700}
      >
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            label="Tên chuyên khoa"
            name="name"
            rules={[
              { required: true, message: "Vui lòng nhập tên chuyên khoa!" },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Mô tả"
            name="description"
            rules={[{ required: true, message: "Vui lòng nhập mô tả!" }]}
          >
            <CKEditor
              editor={ClassicEditor}
              data={form.getFieldValue("description") || ""}
              onChange={(event, editor) => {
                const data = editor.getData();
                form.setFieldsValue({ description: data });
              }}
              config={{
                placeholder: "Nhập mô tả chuyên khoa...",
              }}
            />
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

          {selectedChuyenKhoa && (
            <Form.Item
              label="Trạng thái"
              name="status"
              rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
            >
              <Select>
                <Option value="active">Đang hoạt động</Option>
                <Option value="inactive">Ngưng hoạt động</Option>
              </Select>
            </Form.Item>
          )}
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
                  {selectedChuyenKhoa ? "Cập nhật" : "Thêm chuyên khoa"}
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
      <Modal
        title="Xác nhận xóa"
        open={deleteModalVisible}
        onCancel={() => setDeleteModalVisible(false)}
        footer={
          <div
            style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}
          >
            <Button key="cancel" onClick={() => setDeleteModalVisible(false)}>
              Hủy
            </Button>
            <Button key="ok" danger type="primary" onClick={confirmDelete}>
              Xóa
            </Button>
          </div>
        }
      >
        <p>Bạn có chắc muốn xóa chuyên khoa này?</p>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;
