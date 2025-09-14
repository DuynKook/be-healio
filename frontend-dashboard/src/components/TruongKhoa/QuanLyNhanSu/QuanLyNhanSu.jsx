import { Table, Button, Row, Col, Modal, Descriptions, Spin } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import SearchComponent from "components/Common/Search/SearchComponent";
import { useEffect, useState } from "react";

import { useSelector } from "react-redux";
import { getListBacSiByKhoa } from "../../../services/user.api";

const QuanLyNhanSu = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 3,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [danhSachBacSi, setDanhSachBacSi] = useState([]);
  const user = useSelector((state) => state.account?.user);
  const khoaId = user.khoa?.[0]?._id;

  const handleViewDetail = (record) => {
    setSelectedDoctor(record.raw);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDoctor(null);
  };

  const danhSachBacSiFiltered = danhSachBacSi.filter((doctor) => {
    if (!searchValue) return true;
    const keyword = searchValue.toLowerCase();
    return (
      doctor.name.toLowerCase().includes(keyword) ||
      doctor.email.toLowerCase().includes(keyword) ||
      doctor.phone.toLowerCase().includes(keyword)
    );
  });

  useEffect(() => {
    const fetchDanhSachBacSi = async (khoaId) => {
      setLoading(true);
      try {
        const response = await getListBacSiByKhoa(khoaId);
        console.log("Doctor list response:", response);
        const rawData = response.data || [];

        const tableData = rawData.map((item, index) => ({
          key: item._id,
          stt: index + 1,
          name: item.fullName,
          position: Array.isArray(item.positionId)
            ? item.positionId.map((pos) => pos.name).join(", ")
            : "",
          department: Array.isArray(item.departmentId)
            ? item.departmentId.map((dep) => dep.name).join(", ")
            : "",
          phone: item.phone,
          email: item.email,
          raw: item,
        }));

        setDanhSachBacSi(tableData);
      } catch (error) {
        console.error("Error fetching doctor list:", error);
      } finally {
        setLoading(false);
      }
    };

    if (khoaId) fetchDanhSachBacSi(khoaId);
  }, [khoaId]);

  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      width: 70,
    },
    {
      title: "Họ và tên",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Chức vụ",
      dataIndex: "position",
      key: "position",
    },
    {
      title: "Phòng ban/Khoa",
      dataIndex: "department",
      key: "department",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Chức năng",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          Xem chi tiết
        </Button>
      ),
    },
  ];

  return (
    <>
      <Row>
        <Col
          span={12}
          // 24
          style={{
            padding: "10px 0 30px",
            fontSize: "20px",
            textAlign: "left",
          }}
        >
          <span style={{ fontWeight: "550", color: "#2A95BF" }}>
            DANH SÁCH BÁC SĨ
          </span>
        </Col>
        <Col xs={12}>
          {/* 14 */}
          <SearchComponent
            onSearch={setSearchValue}
            placeholder="Tìm bệnh nhân theo tên, email hoặc số điện thoại"
            className="search-patient"
          />
        </Col>
      </Row>

      <Col xs={24} style={{ marginTop: 20, textAlign: "center" }}>
        <Table
          columns={columns}
          dataSource={danhSachBacSiFiltered}
          rowKey="_id"
          pagination={{
            ...pagination,
            total: danhSachBacSiFiltered.length, // cập nhật total theo dữ liệu đã lọc
            showSizeChanger: true,
            pageSizeOptions: ["3", "5", "10"],
            onChange: (page, size) =>
              setPagination({
                current: page,
                pageSize: size,
                total: danhSachBacSiFiltered.length,
              }),
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} trong ${total} bác sĩ`,
          }}
          loading={loading}
          locale={{
            emptyText:
              danhSachBacSiFiltered.length === 0
                ? "Không tìm thấy bác sĩ phù hợp"
                : "Không có dữ liệu",
          }}
        />
      </Col>

      <Modal
        title="Thông tin chi tiết bác sĩ"
        open={isModalOpen}
        onCancel={handleCloseModal}
        footer={null}
        width={800}
      >
        {selectedDoctor ? (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="Họ và tên">
              {selectedDoctor.fullName}
            </Descriptions.Item>
            <Descriptions.Item label="Giới tính">
              {selectedDoctor.gender ? "Nam" : "Nữ"}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày sinh">
              {new Date(selectedDoctor.dateOfBirth).toLocaleDateString("vi-VN")}
            </Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">
              {selectedDoctor.phone}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {selectedDoctor.email}
            </Descriptions.Item>
            <Descriptions.Item label="Chức vụ" span={2}>
              {selectedDoctor.positionId?.map((pos) => pos.name).join(", ") ||
                "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Khoa" span={2}>
              {selectedDoctor.departmentId?.map((dep) => dep.name).join(", ") ||
                "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Giá khám">
              {selectedDoctor.price?.toLocaleString()} VNĐ
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              {selectedDoctor.status}
            </Descriptions.Item>
            <Descriptions.Item label="Mô tả" span={2}>
              <div
                dangerouslySetInnerHTML={{
                  __html: selectedDoctor.description,
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Spin />
        )}
      </Modal>
    </>
  );
};

export default QuanLyNhanSu;
