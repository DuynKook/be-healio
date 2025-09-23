import {
  Col,
  Form,
  Input,
  message,
  Modal,
  notification,
  Row,
  Select,
  Table,
  Tag,
  Tooltip,
  Button,
} from "antd";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import moment from "moment-timezone";
import {
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  LoadingOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import { BsCameraVideoFill } from "react-icons/bs";
import { IoChatbubbleEllipsesSharp } from "react-icons/io5";
import { FaEye } from "react-icons/fa";
import { RiEdit2Fill, RiCalendar2Fill } from "react-icons/ri";

import AppoitmentDetails from "./AppointmentDetails";
import ModalBooking from "../BookingAppointment/ModalBooking";
import ModalMedicalExamination from "../MedicalExamination/ModalMedicalExamination";
import SearchComponent from "components/Common/Search/SearchComponent";
import { triggerReloadMedicalData } from "@redux/app/globalSlice";
import "./Appointment.css";
import {
  fetchMedicalExaminationsByDoctor,
  updateMedicalExaminationStatus,
} from "../../../services/medicationRecord.api";
import { sendCancellationEmailToPatient } from "../../../services/email.api";

const STATUS_MAP = {
  pending: "Chờ khám",
  in_progress: "Đang khám",
  completed: "Đã khám",
  cancelled: "Đã hủy",
};

const PAYMENT_STATUS_MAP = {
  pending: "Chưa thanh toán",
  partial: "Thanh toán cọc",
  paid: "Đã thanh toán",
  refunded: "Hoàn tiền",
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
};

const Appointment = () => {
  const [originalData, setOriginalData] = useState([]);
  const [dataOrder, setDataOrder] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 3,
    total: 0,
  });
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("tatca");
  const [paymentFilter, setPaymentFilter] = useState("tatca");
  const [viewModal, setViewModal] = useState({ open: false, data: null });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rescheduleModal, setRescheduleModal] = useState({
    open: false,
    record: null,
  });
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  const user = useSelector((state) => state.account?.user);
  const [updatingId, setUpdatingId] = useState(null);
  const [cancelModal, setCancelModal] = useState({ open: false, record: null });
  const [cancelReason, setCancelReason] = useState("");
  const [dateFilterType, setDateFilterType] = useState("tatca"); // 'today', '7days', 'custom', 'tatca'
  const [consultationFilter, setConsultationFilter] = useState("tatca");
  const [customDate, setCustomDate] = useState(null); // moment object
  const today = moment().startOf("day");
  const sevenDaysAgo = moment().subtract(7, "days").startOf("day");
  const [isloading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const reloadMedicalData = useSelector(
    (state) => state.global.reloadMedicalData
  );
  const dispatch = useDispatch();

  const CONSULTATION_TYPE_MAP = {
    online: "Khám trực tuyến",
    offline: "Khám trực tiếp",
  };
  // ---- Fetch data ----

  const fetchData = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await fetchMedicalExaminationsByDoctor(user._id);
      console.log("Fetched appointments:", res.data);
      if (res?.data) {
        const sorted = [...res.data].sort((a, b) => {
          const today = moment().startOf("day");
          const aDate = moment(a.scheduledDate).startOf("day");
          const bDate = moment(b.scheduledDate).startOf("day");

          const aIsToday = aDate.isSame(today, "day");
          const bIsToday = bDate.isSame(today, "day");

          // 1. Ưu tiên lịch khám hôm nay
          if (aIsToday && !bIsToday) return -1;
          if (!aIsToday && bIsToday) return 1;

          // 2. Nếu cùng ngày -> pending trước
          if (aDate.isSame(bDate, "day")) {
            if (a.status === "pending" && b.status !== "pending") return -1;
            if (a.status !== "pending" && b.status === "pending") return 1;

            // 2.1 Nếu cùng trạng thái thì sắp theo createdAt mới nhất
            return new Date(b.createdAt) - new Date(a.createdAt);
          }

          // 3. Nếu khác ngày -> ngày gần nhất trước
          return aDate - bDate;
        });

        setOriginalData(sorted);
        filterAndPaginate(sorted);
      }
    } catch {
      notification.error({
        message: "Lỗi",
        description: "Tải dữ liệu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [reloadMedicalData]);

  // ---- Filter & paginate ----
  useEffect(() => {
    filterAndPaginate(originalData);
  }, [
    originalData,
    pagination.current,
    pagination.pageSize,
    searchValue,
    statusFilter,
    paymentFilter,
    dateFilterType,
    customDate,
  ]);
  useEffect(() => {
    if (dateFilterType === "custom" && !customDate) {
      setCustomDate(moment());
    }
  }, [dateFilterType]);

  const filterAndPaginate = (data) => {
    const keyword = searchValue.toLowerCase();

    const filtered = data.filter((item) => {
      const matchSearch = [
        item.patientProfileId?.fullName,
        item.patientProfileId?.email,
        item.patientProfileId?.phoneNumber,
      ].some((field) => field?.toLowerCase().includes(keyword));

      const matchStatus =
        statusFilter === "tatca" || item.status === statusFilter;

      const matchPayment =
        paymentFilter === "tatca" || item.paymentStatus === paymentFilter;

      const matchConsultation =
        consultationFilter === "tatca" ||
        item.consultationType === consultationFilter;

      // ---- THỜI GIAN ----
      const examDate = moment(item.scheduledDate).startOf("day");
      let matchDate = true;

      if (dateFilterType === "today") {
        matchDate = examDate.isSame(today, "day");
      } else if (dateFilterType === "7days") {
        matchDate =
          examDate.isSameOrAfter(sevenDaysAgo, "day") &&
          examDate.isSameOrBefore(today, "day");
      } else if (dateFilterType === "custom" && customDate) {
        matchDate = examDate.isSame(customDate, "day");
      }

      return (
        matchSearch &&
        matchStatus &&
        matchPayment &&
        matchConsultation &&
        matchDate
      );
    });

    const { current, pageSize } = pagination;
    const paginated = filtered.slice(
      (current - 1) * pageSize,
      current * pageSize
    );
    setDataOrder(paginated);
    setPagination((prev) => ({ ...prev, total: filtered.length }));
  };

  useEffect(() => {
    filterAndPaginate(originalData);
  }, [dateFilterType, customDate]);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, current: 1 }));
    filterAndPaginate(originalData);
  }, [consultationFilter]);

  // ---- Handlers ----
  const handleStatusChange = async (status, record) => {
    if (status === "cancelled") {
      setCancelModal({ open: true, record });
    } else {
      const updatedRecord = { ...record, status };
      setDataOrder((prev) =>
        prev.map((item) => (item._id === record._id ? updatedRecord : item))
      );

      setUpdatingId(record._id);

      try {
        const res = await updateMedicalExaminationStatus(record._id, status);
        if (res?.data) {
          message.success("Cập nhật trạng thái khám thành công");
          dispatch(triggerReloadMedicalData());
          await fetchData(); /// fetch lại data sau mỗi lần cập nhật trạng thái khám thành công
          setPagination((prev) => ({ ...prev, current: 1 }));
          const freshData = await fetchMedicalExaminationsByDoctor(user._id);
          setOriginalData(freshData.data);
        } else throw new Error();
      } catch {
        message.error("Cập nhật trạng thái khám thất bại");
        setDataOrder((prev) =>
          prev.map((item) => (item._id === record._id ? { ...record } : item))
        );
      } finally {
        setUpdatingId(null);
      }
    }
  };

  const handlePaymentStatusChange = async (paymentStatus, record) => {
    try {
      const res = await updateMedicalExaminationStatus(record._id, {
        paymentStatus,
      });
      if (res?.status) {
        message.success("Cập nhật trạng thái thanh toán thành công");
        await fetchData();
        setPagination((prev) => ({ ...prev, current: 1 }));
        const freshData = await fetchMedicalExaminationsByDoctor(user._id);
        setOriginalData(freshData.data);
      }
    } catch {
      notification.error({
        message: "Lỗi",
        description: "Cập nhật trạng thái thanh toán thất bại.",
      });
    }
  };

  const confirmCancelAndSendMail = async () => {
    const { record } = cancelModal;

    if (!cancelReason) {
      message.warning("Vui lòng nhập lý do hủy lịch.");
      return;
    }

    setUpdatingId(record._id);
    setIsLoading(true);

    try {
      await sendCancellationEmailToPatient({
        email: record.patientProfileId?.email,
        hoTen: record.patientProfileId?.fullName,
        ngayKham: moment(record.scheduledDate).format("DD/MM/YYYY"),
        gioKham: record.scheduledTimeSlot,
        hinhThucKham: record.consultationType || "Không rõ",
        tenBacSi: user?.fullName || "Bác sĩ",
        khoa: record.specialty || "N/A",
        diaChi: record.clinicAddress || "N/A",
        soThuTu: record.queueNumber || "N/A",
        lyDoHuy: cancelReason,
      });

      await updateMedicalExaminationStatus(
        record._id,
        "cancelled",
        cancelReason
      );

      message.success("Đã hủy lịch và gửi email thành công.");
      dispatch(triggerReloadMedicalData());
      setCancelModal({ open: false, record: null });
      setCancelReason("");
    } catch {
      message.error("Hủy lịch thất bại hoặc gửi email lỗi.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEditClick = (record) => {
    setEditingRecord(record);
    setIsModalOpen(true);
    form.setFieldsValue({
      hoTen: record.patientProfileId?.fullName,
      ngayKham: moment(record.scheduledDate),
      tienSu: record.pastMedicalHistory,
      chuanDoan: record.diagnosis,
      lyDoKham: record.reasonForVisit,
    });
  };

  const buttonStyle = {
    height: 36,
    fontWeight: 600,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    fontSize: 14,
    cursor: "pointer",
    transition: "background-color 0.3s ease, color 0.3s ease",
    padding: "0 12px",
    userSelect: "none",
    border: "1.5px solid",
    width: "100%",
  };

  const colors = {
    view: {
      bg: "#e6f7ff",
      border: "#1890ff",
      color: "#1890ff",
      hoverBg: "#bae7ff",
    },
    edit: {
      bg: "#fafafa",
      border: "#d9d9d9",
      color: "#595959",
      hoverBg: "#f5f5f5",
    },
    call: {
      bg: "#f0f5ff",
      border: "#597ef7",
      color: "#597ef7",
      hoverBg: "#adc6ff",
    },
    chat: {
      bg: "#f6ffed",
      border: "#73d13d",
      color: "#389e0d",
      hoverBg: "#b7eb8f",
    },
    reschedule: {
      bg: "#f9f0ff",
      border: "#9254de",
      color: "#722ed1",
      hoverBg: "#d3adf7",
    },
  };

  const ActionButton = ({ colorKey, icon, children, disabled, onClick }) => {
    const color = colors[colorKey];

    return (
      <button
        style={{
          ...buttonStyle,
          backgroundColor: disabled ? "#f5f5f5" : color.bg,
          borderColor: disabled ? "#d9d9d9" : color.border,
          color: disabled ? "#bfbfbf" : color.color,
          cursor: disabled ? "not-allowed" : "pointer",
        }}
        onClick={disabled ? undefined : onClick}
        onMouseEnter={(e) => {
          if (!disabled) e.currentTarget.style.backgroundColor = color.hoverBg;
        }}
        onMouseLeave={(e) => {
          if (!disabled) e.currentTarget.style.backgroundColor = color.bg;
        }}
        disabled={disabled}
        title={children}
        type="button"
      >
        {icon}
        {children}
      </button>
    );
  };

  const renderActions = (record) => {
    const isDisabled = record.status === "cancelled";

    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 8,
          width: 180,
        }}
      >
        <ActionButton
          colorKey="view"
          icon={<FaEye />}
          onClick={() => setViewModal({ open: true, data: record })}
        >
          Xem
        </ActionButton>

        <ActionButton
          colorKey="edit"
          icon={<RiEdit2Fill />}
          disabled={isDisabled}
          onClick={() => handleEditClick(record)}
        >
          Sửa
        </ActionButton>

        <ActionButton
          colorKey="call"
          icon={<BsCameraVideoFill />}
          disabled={isDisabled}
          onClick={() => {
            window.open(
              `http://localhost:3001/doctor/video-call?appointmentId=${record._id}&patientId=${record.patientId}&doctorId=${record.doctorId._id}&currentUserID=${user?._id}&currentRole=${user?.role}`,
              "_blank"
            );
          }}
        >
          Gọi video
        </ActionButton>

        <ActionButton
          colorKey="chat"
          icon={<IoChatbubbleEllipsesSharp />}
          disabled={isDisabled}
          onClick={() =>
            navigate(
              `/doctor/messages?senderID=${user?._id}&receiverID=${record.patientId}`
            )
          }
        >
          Nhắn tin
        </ActionButton>

        {/* Nút này chiếm cả hàng */}
        <div style={{ gridColumn: "span 2" }}>
          <ActionButton
            colorKey="reschedule"
            icon={<RiCalendar2Fill />}
            disabled={isDisabled}
            onClick={() => setRescheduleModal({ open: true, record })}
          >
            Tái khám
          </ActionButton>
        </div>
      </div>
    );
  };

  const columns = [
    // {
    //   title: "STT",
    //   render: (_, __, index) =>
    //     (pagination.current - 1) * pagination.pageSize + index + 1,
    // },
    {
      title: "STT khám",

      render: (_, r) => (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <span>{r.queueNumber}</span>
        </div>
      ),
    },
    {
      title: "Thông tin bệnh nhân",
      render: (_, r) => (
        <>
          <b>{r.patientProfileId?.fullName}</b>
          <br />
          SĐT: {r.patientProfileId?.phoneNumber} <br />
          Email: {r.patientProfileId?.email}
        </>
      ),
    },
    {
      title: "Thời gian khám",
      render: (_, r) => (
        <>
          <span>Ngày khám: {moment(r.scheduledDate).format("DD/MM/YYYY")}</span>
          <br />
          <span>Khung giờ: {r.scheduledTimeSlot}</span>
          <br />
          <span>
            Hình thức khám:{" "}
            {CONSULTATION_TYPE_MAP[r.consultationType] || "Không rõ"}
          </span>
        </>
      ),
    },
    {
      title: "Trạng thái khám",
      render: (_, r) => (
        <Select
          value={r.status}
          onChange={(v) => handleStatusChange(v, r)}
          options={Object.entries(STATUS_MAP).map(([value, label]) => ({
            value,
            label: (
              <Tag
                icon={STATUS_ICON_MAP[value]}
                color={STATUS_COLOR_MAP[value]}
                style={{ margin: 0 }}
              >
                {label}
              </Tag>
            ),
          }))}
        />
      ),
    },
    {
      title: "Thanh toán",
      render: (_, r) => (
        <Tag
          color={PAYMENT_COLOR_MAP[r.paymentStatus]}
          icon={PAYMENT_ICON_MAP[r.paymentStatus]}
          style={{ margin: 0 }}
        >
          {PAYMENT_STATUS_MAP[r.paymentStatus] || "Không rõ"}
        </Tag>
      ),
    },
    { title: "Chức năng", render: (_, r) => renderActions(r) },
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
            DANH SÁCH LỊCH HẸN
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
      {/* <Row gutter={[20, 25]} justify={"center"} style={{ marginBottom: 20 }}>
        
      </Row> */}

      <Row gutter={[20, 25]} justify={"center"}>
        <Col xs={5}>
          <Select
            value={consultationFilter}
            onChange={setConsultationFilter}
            className="custom-select-height"
            options={[
              { value: "tatca", label: "Tất cả hình thức khám" },
              { value: "online", label: "Khám trực tuyến" },
              { value: "offline", label: "Khám trực tiếp" },
            ]}
          />
        </Col>
        <Col xs={5}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="custom-select-height"
            options={[
              { value: "tatca", label: "Tất cả trạng thái khám" },
              ...Object.entries(STATUS_MAP).map(([v, l]) => ({
                value: v,
                label: l,
              })),
            ]}
          />
        </Col>
        <Col xs={5}>
          <Select
            value={paymentFilter}
            onChange={setPaymentFilter}
            className="custom-select-height"
            options={[
              { value: "tatca", label: "Tất cả trạng thái thanh toán" },
              ...Object.entries(PAYMENT_STATUS_MAP).map(([v, l]) => ({
                value: v,
                label: l,
              })),
            ]}
          />
        </Col>

        <Col xs={5}>
          <Select
            value={dateFilterType}
            onChange={setDateFilterType}
            options={[
              { value: "tatca", label: "Tất cả thời gian" },
              { value: "today", label: "Hôm nay" },
              { value: "7days", label: "7 ngày qua" },
              { value: "custom", label: "Chọn ngày cụ thể" },
            ]}
            className="custom-select-height"
          />
        </Col>

        {dateFilterType === "custom" && (
          <Col xs={5}>
            <Form.Item noStyle>
              <Input
                type="date"
                value={
                  customDate
                    ? customDate.format("YYYY-MM-DD")
                    : moment().format("YYYY-MM-DD")
                }
                onChange={(e) => setCustomDate(moment(e.target.value))}
                style={{ cursor: "pointer" }}
              />
            </Form.Item>
          </Col>
        )}
        <Col xs={24} style={{ marginTop: 20, textAlign: "center" }}>
          <Table
            columns={columns}
            dataSource={dataOrder}
            rowKey="_id"
            pagination={{
              ...pagination,
              showSizeChanger: true,
              pageSizeOptions: ["3", "5", "10"],
              onChange: (page, size) =>
                setPagination({
                  current: page,
                  pageSize: size,
                  total: pagination.total,
                }),
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} trong ${total} lịch khám`,
            }}
            loading={loading}
            locale={{
              emptyText:
                dataOrder.length === 0
                  ? "Không có lịch khám"
                  : "Không có dữ liệu",
            }}
          />
        </Col>
      </Row>

      <AppoitmentDetails
        openViewDH={viewModal.open}
        dataViewDH={viewModal.data}
        setOpenViewDH={(open) => setViewModal((prev) => ({ ...prev, open }))}
      />

      <ModalMedicalExamination
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        editingRecord={editingRecord}
        form={form}
        setEditingRecord={setEditingRecord}
        fetchData={fetchData}
        setPagination={setPagination}
      />

      <Modal
        title="Hủy lịch khám"
        open={cancelModal.open}
        onCancel={() => setCancelModal({ open: false, record: null })}
        onOk={confirmCancelAndSendMail}
        okText="Xác nhận hủy và gửi mail"
        cancelText="Hủy bỏ"
        confirmLoading={isloading || updatingId === cancelModal.record?._id}
        okButtonProps={{
          style: {
            backgroundColor: "#1677ff",
            borderColor: "#1677ff",
            color: "white",
            fontWeight: "600",
            width: 200,
          },
        }}
        cancelButtonProps={{
          style: {
            borderColor: "#d9d9d9",
            fontWeight: "500",
            width: 100,
          },
        }}
      >
        <p>Vui lòng nhập lý do hủy để gửi cho bệnh nhân:</p>
        <Input.TextArea
          rows={4}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          placeholder="Ví dụ: Bác sĩ có việc đột xuất, xin lỗi vì sự bất tiện này..."
        />
      </Modal>
      <ModalBooking
        open={rescheduleModal.open}
        onClose={() => setRescheduleModal({ open: false, record: null })}
        record={rescheduleModal.record}
      />
    </>
  );
};

export default Appointment;
