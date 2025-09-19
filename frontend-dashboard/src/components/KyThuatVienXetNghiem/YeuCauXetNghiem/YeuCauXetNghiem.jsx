import React, { useEffect, useState } from "react";
import {
  Table,
  Select,
  message,
  Tooltip,
  Button,
  Modal,
  Input,
  Descriptions,
  Upload,
  Tag,
} from "antd";
import {
  EditOutlined,
  ClockCircleOutlined,
  LoadingOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  UndoOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  capNhatKetQuaXetNghiem,
  fetchAllPhieuXetNghiem,
  updatePhieuXetNghiemStatus,
} from "../../../services/laboratoryTestRecord.api";
import { fetchDanhSachThietBi } from "../../../services/medicalEquipment.api";
import { fetchCoSoVatChat } from "../../../services/facility.api";
import { uploadFile } from "../../../services/upload.api";
const { Option } = Select;

const STATUS_MAP = {
  pending: "Chờ kết quả", 
  in_progress: "Đang xử lý",
  completed: "Hoàn thành",
  cancelled: "Hủy"
};

const PAYMENT_STATUS_MAP = {
  pending: "Chưa thanh toán",
  partial: "Thanh toán cọc",
  paid: "Đã thanh toán",
  refunded: "Hoàn tiền",
  cancelled: "Hủy thanh toán",
};

const STATUS_COLOR_MAP = {
  pending: "orange",
  in_progress: "blue",
  completed: "green",
  cancelled: "red",
};

const PAYMENT_COLOR_MAP = {
  pending: "red",
  partial: "orange",
  paid: "green",
  refunded: "orange",
  cancelled: "grey",
};

const STATUS_ICON_MAP = {
  pending: <ClockCircleOutlined />,
  in_progress: <LoadingOutlined />,
  completed: <CheckCircleOutlined />,
  cancelled: <CloseCircleOutlined />,
};

const PAYMENT_ICON_MAP = {
  pending: <DollarOutlined />,
  paid: <CheckCircleOutlined />,
  refunded: <UndoOutlined />,
  partial: <CheckCircleOutlined />,
  cancelled: <CloseCircleOutlined />,
};

const TestList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPhieu, setSelectedPhieu] = useState(null);
  const [danhSachXetNghiem, setDanhSachXetNghiem] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchAllPhieuXetNghiem();
      if (res.data) {
        const formatted = res.data.map((item, index) => ({
          ...item,
          soThuTu: item.sequenceNumber,
          patientName: item.medicalExamination?.patientProfileId?.fullName || "",
          yearOfBirth: item.medicalExamination?.patientProfileId?.dateOfBirth
            ? new Date(item.medicalExamination.patientProfileId.dateOfBirth).getFullYear()
            : "",
          address: item.medicalExamination?.patientProfileId?.address || "",
          doctorName: item.medicalExamination?.doctorId?.fullName || "",
          testDate: item.medicalExamination?.scheduledDate
            ? new Date(item.medicalExamination.scheduledDate).toLocaleDateString("vi-VN")
            : "",
          status: item.status,
          paymentStatus: item.paymentStatus,
          equipment: item.equipmentId?.name || "—",
          facility: item.facilityId?.name || "—",
        }));
        setData(formatted);
      }
    } catch (err) {
      message.error("Lấy dữ liệu thất bại");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

    // gọi API nạp danh sách cơ sở & thiết bị khi mở modal
  const loadFacilitiesAndEquipments = async () => {
    try {
      const [resFacilities, resEquipments] = await Promise.all([
        fetchCoSoVatChat(),
        fetchDanhSachThietBi(),
      ]);
      setFacilities(resFacilities.data || []);
      setEquipments(resEquipments.data || []);
    } catch {
      message.error("Không thể tải cơ sở vật chất hoặc thiết bị");
    }
  };

  const handleEdit = (record) => {
    const items = record.testItems || [];

    setDanhSachXetNghiem(
      items.map((item, index) => ({
        _id: item._id,
        key: index,
        stt: index + 1,
        testName: item.laboratoryTestCategoryId?.name || "",
        group: item.laboratoryTestCategoryId?.group || "",
        referenceRange: item.laboratoryTestCategoryId?.referenceRange || "",
        unit: item.laboratoryTestCategoryId?.unit || "",
        result: item.result || "",
        note: item.note || "",
        taiLieu: (item.attachments || []).map((fileName, idx) => ({
          uid: `${item._id}-doc-${idx}`,
          name: fileName,
          status: "done",
          url: `${import.meta.env.VITE_BACKEND_URL}/public/docs/upload/${fileName}`,
        })),
      }))
    );

    setSelectedPhieu(record);
    setSelectedFacility(record.facilityId?._id || null);
    setSelectedEquipment(record.equipmentId?._id || null);
    loadFacilitiesAndEquipments();
    setModalVisible(true);
  };
  // Khi nhập kết quả hoặc kết luận
  const handleInputChange = (key, field, value) => {
    const newData = danhSachXetNghiem.map((item) =>
      item.key === key ? { ...item, [field]: value } : item
    );
    setDanhSachXetNghiem(newData);
  };

  // Khi thay đổi file upload
  const handleUploadChange = (key, field, fileList) => {
    const newData = danhSachXetNghiem.map((item) =>
      item.key === key ? { ...item, [field]: fileList } : item
    );
    setDanhSachXetNghiem(newData);
  };

  // Lưu kết quả xét nghiệm
  const handleSaveResults = async () => {
    try {
      const testItemsResults = danhSachXetNghiem.map(item => ({
        _id: item._id,
        result: item.result,
        note: item.note,
        attachments: (item.taiLieu || []).map((f) => f.name),
      }));
      await capNhatKetQuaXetNghiem(
        selectedPhieu._id, 
        testItemsResults, 
        selectedFacility, 
        selectedEquipment
      );

      message.success("Lưu kết quả thành công");
      setModalVisible(false);
      setSelectedPhieu(null);
      setDanhSachXetNghiem([]);
      setSelectedFacility(null);
      setSelectedEquipment(null);
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "Lưu kết quả thất bại");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updatePhieuXetNghiemStatus(id, newStatus);
      message.success("Cập nhật trạng thái thành công");
      loadData();
    } catch (err) {
      message.error(err.response?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  const columnsMain = [
    { title: "STT", dataIndex: "soThuTu", key: "soThuTu" },
    { title: "Bệnh nhân", dataIndex: "patientName", key: "patientName" },
    { title: "Bác sĩ chỉ định", dataIndex: "doctorName", key: "doctorName" },
    { title: "Ngày chỉ định", dataIndex: "testDate", key: "testDate" },
    {
      title: "Trạng thái phiếu",
      dataIndex: "status",
      key: "status",
      render: (status, record) => (
        <Select
          value={status}
          onChange={(value) => handleStatusChange(record._id, value)}
          style={{ width: 150 }}
        >
          {Object.keys(STATUS_MAP).map((key) => (
            <Option key={key} value={key}>
              {STATUS_MAP[key]}
            </Option>
          ))}
        </Select>
      ),
    },
    {
      title: "Trạng thái thanh toán",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (paymentStatus) => (
        <Tag
          color={PAYMENT_COLOR_MAP[paymentStatus]}
          icon={PAYMENT_ICON_MAP[paymentStatus]}
        >
          {PAYMENT_STATUS_MAP[paymentStatus]}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Tooltip title="Nhập kết quả">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
        </Tooltip>
      ),
    },
  ];

  const columnsDetail = [
    { title: "STT", dataIndex: "stt", key: "stt", width: 60, align: "center" },
    { title: "Tên xét nghiệm", dataIndex: "testName", key: "testName", align: "center" },
    { title: "Nhóm", dataIndex: "group", key: "group", align: "center" },
    { title: "Giá trị tham chiếu", dataIndex: "referenceRange", key: "referenceRange", align: "center" },
    { title: "Đơn vị", dataIndex: "unit", key: "unit", align: "center" },
    {
      title: "Tài liệu",
      dataIndex: "taiLieu",
      key: "taiLieu",
      align: "center",
      render: (_, record) => (
        <Upload
          multiple
          fileList={record.taiLieu || []}
          accept=".pdf,.doc,.docx"
          customRequest={async ({ file, onSuccess, onError }) => {
            try {
              const res = await uploadFile(file);
              const result = res.data;
              if (result?.status === "success") {
                const fileName = result.path;
                handleUploadChange(record.key, "taiLieu", [
                  ...(record.taiLieu || []),
                  { uid: file.uid, name: fileName, status: "done", url: fileName },
                ]);
                onSuccess(result, file);
              } else {
                throw new Error(result?.error || "Upload file thất bại!");
              }
            } catch (err) {
              onError(err);
            }
          }}
          onRemove={(file) =>
            handleUploadChange(
              record.key,
              "taiLieu",
              (record.taiLieu || []).filter((f) => f.uid !== file.uid)
            )
          }
        >
          <Button icon={<PlusOutlined />}>Thêm file</Button>
        </Upload>
      ),
    },
    {
      title: "Kết quả",
      dataIndex: "result",
      key: "result",
      align: "center",
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(record.key, "result", e.target.value)}
        />
      ),
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      key: "note",
      align: "center",
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => handleInputChange(record.key, "note", e.target.value)}
        />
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
          DANH SÁCH YÊU CẦU XÉT NGHIỆM
        </span>
      </div>

      <Table
        rowKey="_id"
        columns={columnsMain}
        dataSource={data}
        loading={loading}
      />

      <Modal
        open={modalVisible}
        title={
          <div style={{ textAlign: "center", fontSize: 20, fontWeight: 600 }}>
            KẾT QUẢ XÉT NGHIỆM
          </div>
        }
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={900}
      >
        {selectedPhieu && (
          <>
            <Descriptions
              bordered
              size="small"
              column={2}
              style={{ marginBottom: 20 }}
            >
              <Descriptions.Item label="Họ tên">
                {selectedPhieu.patientName}
              </Descriptions.Item>
              <Descriptions.Item label="Năm sinh">
                {selectedPhieu.yearOfBirth || "N/A"}
              </Descriptions.Item>
              <Descriptions.Item label="Địa chỉ">
                {selectedPhieu.address
                  ? `${selectedPhieu.address.streetDetail}, ${selectedPhieu.address.ward}, ${selectedPhieu.address.district}, ${selectedPhieu.address.province}`
                  : "N/A"}
              </Descriptions.Item>
              <Descriptions.Item label="Bác sĩ chỉ định">
                {selectedPhieu.doctorName}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày chỉ định">
                {selectedPhieu.testDate}
              </Descriptions.Item>
            </Descriptions>

        <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <label>Cơ sở vật chất</label>
            <Select
              style={{ width: "100%" }}
              placeholder="Chọn cơ sở"
              value={selectedFacility}
              onChange={setSelectedFacility}
            >
              {facilities.map(f => (
                <Select.Option key={f._id} value={f._id}>
                  {f.name}
                </Select.Option>
              ))}
            </Select>
          </div>

          <div style={{ flex: 1 }}>
            <label>Thiết bị</label>
            <Select
              style={{ width: "100%" }}
              placeholder="Chọn thiết bị"
              value={selectedEquipment}
              onChange={setSelectedEquipment}
            >
              {equipments.map(e => (
                <Select.Option key={e._id} value={e._id}>
                  {e.name}
                </Select.Option>
              ))}
            </Select>
          </div>
        </div>

            <Table
              rowKey="key"
              columns={columnsDetail}
              dataSource={danhSachXetNghiem}
              pagination={false}
              bordered
              size="small"
            />
          </>
        )}
        <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
          <div
            style={{
              display: "flex",
              gap: 20,
              minWidth: 400,
              justifyContent: "space-between",
            }}
          >
            <Button type="primary" onClick={handleSaveResults}>
              Lưu kết quả
            </Button>
            <Button onClick={() => setModalVisible(false)}>Hủy</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TestList;
