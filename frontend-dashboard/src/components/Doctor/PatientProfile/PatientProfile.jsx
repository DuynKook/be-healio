import { Col, Row, Space, Table, Tooltip, Select, DatePicker } from "antd";
import { useEffect, useState, useCallback } from "react";
import { FaEye } from "react-icons/fa";
import { useSelector } from "react-redux";
import ModalPatientProfile from "./ModalPatientProfile";
import SearchComponent from "components/Common/Search/SearchComponent";
import { fetchMedicalExaminationsByDoctor } from "services/medicationRecord.api";
import { fetchPatientProfilesByID } from "services/patientProfile.api";
import moment from "moment";

const { Option } = Select;

const PatientProfile = () => {
  const [openView, setOpenView] = useState(false);
  const [dataView, setDataView] = useState([]);
  const [dataOrder, setDataOrder] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 4,
    total: 0,
  });
  const [loading, setLoading] = useState(false);

  const user = useSelector((state) => state.account.user);
  const reloadMedicalData = useSelector(
    (state) => state.global.reloadMedicalData
  );

  // filter state
  const [searchKeyword, setSearchKeyword] = useState("");
  const [dateFilterType, setDateFilterType] = useState("tatca"); // tatca | today | 7days | custom
  const [customDate, setCustomDate] = useState(null);

  const today = moment().startOf("day");
  const sevenDaysAgo = moment().subtract(7, "days").startOf("day");

  const fetchPatientData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);

    try {
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      const completedExams = (res?.data || []).filter(
        (exam) => exam.status === "completed"
      );

      // gom nhóm theo patientProfileId
      const grouped = completedExams.reduce((acc, exam) => {
        const patient = exam.patientProfileId;
        if (!patient?._id) return acc;

        const id = patient._id;
        if (!acc[id]) {
          acc[id] = { patientId: id, soLanDaKham: 1, lichKham: [exam] };
        } else {
          acc[id].soLanDaKham += 1;
          acc[id].lichKham.push(exam);
        }
        return acc;
      }, {});

      // lấy hồ sơ chi tiết
      const patientIds = Object.keys(grouped);
      const profiles = await Promise.all(
        patientIds.map(async (id) => {
          try {
            const profileRes = await fetchPatientProfilesByID(id);
            return profileRes?.data;
          } catch {
            return null;
          }
        })
      );

      // merge hồ sơ
      profiles.forEach((profile) => {
        if (profile && grouped[profile._id]) {
          grouped[profile._id] = {
            ...grouped[profile._id],
            fullName: profile.fullName || "",
            email: profile.email || "",
            phone: profile.phoneNumber || "",
            address: profile.address || {},
          };
        }
      });

      const result = Object.values(grouped);
      setOriginalData(result);
      applyFilters(searchKeyword, dateFilterType, customDate, result); // filter ngay khi fetch xong
    } catch (error) {
      console.error("Error fetching patient data:", error);
      setOriginalData([]);
      setDataOrder([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchPatientData();
  }, [fetchPatientData, reloadMedicalData]);

  /** Gộp filter tìm kiếm + thời gian */
  const applyFilters = (
    keyword = searchKeyword,
    filterType = dateFilterType,
    custom = customDate,
    sourceData = originalData
  ) => {
    const lowerKeyword = keyword.toLowerCase();

    const filtered = sourceData.filter((item) => {
      // 1. tìm kiếm
      const matchesSearch =
        item.fullName?.toLowerCase().includes(lowerKeyword) ||
        item.email?.toLowerCase().includes(lowerKeyword) ||
        item.phone?.includes(keyword);

      // 2. lọc thời gian
      let matchesDate = true;
      if (filterType === "today") {
        matchesDate = item.lichKham.some((exam) =>
          moment(exam.scheduledDate).isSame(today, "day")
        );
      } else if (filterType === "7days") {
        matchesDate = item.lichKham.some((exam) =>
          moment(exam.scheduledDate).isBetween(
            sevenDaysAgo,
            today.clone().endOf("day"),
            null,
            "[]"
          )
        );
      } else if (filterType === "custom" && custom) {
        matchesDate = item.lichKham.some((exam) =>
          moment(exam.scheduledDate).isSame(custom, "day")
        );
      }

      return matchesSearch && matchesDate;
    });

    setDataOrder(filtered);
    setPagination((prev) => ({ ...prev, total: filtered.length, current: 1 }));
  };

  /** event: search */
  const handleSearch = (value) => {
    setSearchKeyword(value);
    applyFilters(value, dateFilterType, customDate);
  };

  /** event: chọn filter thời gian */
  const handleDateFilterChange = (value) => {
    setDateFilterType(value);
    if (value !== "custom") {
      setCustomDate(null);
      applyFilters(searchKeyword, value, null);
    }
  };

  /** event: chọn ngày custom */
  const handleCustomDateChange = (date) => {
    setCustomDate(date);
    applyFilters(searchKeyword, "custom", date);
  };

  /** Xử lý xem chi tiết */
  const handleViewDetails = (record) => {
    setDataView(record.lichKham);
    setOpenView(true);
  };

  /** Cấu hình cột bảng */
  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      width: 100,
      render: (_, __, index) => (
        <span>
          {index + 1 + (pagination.current - 1) * pagination.pageSize}
        </span>
      ),
    },
    {
      title: "Bệnh nhân",
      dataIndex: "fullName",
      render: (_, record) => (
        <div>
          <strong>{record.fullName}</strong> <br />
          <span>Email: {record.email}</span> <br />
          <span>Số điện thoại: {record.phone}</span> <br />
          <span>
            Địa chỉ:{" "}
            {[
              record.address?.streetDetail,
              record.address?.ward,
              record.address?.district,
              record.address?.province,
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>
      ),
    },
    {
      title: "Số lần đã khám",
      dataIndex: "soLanDaKham",
      width: 200,
      render: (text) => <strong>{text} lần</strong>,
    },
    {
      title: "Chức năng",
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Xem chi tiết hồ sơ bệnh nhân" color="green">
            <FaEye
              style={{ color: "green", cursor: "pointer", fontSize: 18 }}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Row>
        <Col
          span={24}
          style={{ padding: "10px 0 30px", fontSize: 20, textAlign: "center" }}
        >
          <span style={{ fontWeight: 550, color: "#2A95BF" }}>
            HỒ SƠ BỆNH NHÂN ĐÃ KHÁM
          </span>
        </Col>
      </Row>
      <Row gutter={[20, 10]} justify="center">
        <Col xs={24} md={12} style={{ display: "flex", gap: 10 }}>
          <Select
            value={dateFilterType}
            onChange={handleDateFilterChange}
            style={{ width: 160 }}
          >
            <Option value="tatca">Tất cả</Option>
            <Option value="today">Hôm nay</Option>
            <Option value="7days">7 ngày gần đây</Option>
            <Option value="custom">Chọn ngày</Option>
          </Select>
          {dateFilterType === "custom" && (
            <DatePicker
              value={customDate}
              onChange={handleCustomDateChange}
              format="DD/MM/YYYY"
            />
          )}
        </Col>
        <Col xs={24} md={12}>
          <SearchComponent
            onSearch={handleSearch}
            placeholder="Tìm bệnh nhân theo tên, email hoặc số điện thoại"
            className="search-patient"
          />
        </Col>
      </Row>
      <Row style={{ marginTop: 20 }}>
        <Col xs={24}>
          <Table
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              onChange: (page) =>
                setPagination((prev) => ({ ...prev, current: page })),
            }}
            loading={loading}
            columns={columns}
            dataSource={dataOrder}
            rowKey={(record) => record.patientId}
            locale={
              dataOrder.length === 0
                ? { emptyText: "Không có hồ sơ bệnh nhân phù hợp" }
                : {}
            }
          />
        </Col>
      </Row>
      <ModalPatientProfile
        openView={openView}
        setOpenView={setOpenView}
        dataView={dataView}
        setDataView={setDataView}
      />
    </>
  );
};

export default PatientProfile;
