import {
  Button,
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  message,
  notification,
  Row,
  Modal,
  Card,
  Select,
  Tabs,
  Table,
  Checkbox,
  Radio,
  Space,
} from "antd";
import { useEffect, useRef, useState } from "react";
import { FaSave, FaTrashAlt, FaPlus, FaPrint } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useReactToPrint } from "react-to-print";

import { triggerReloadMedicalData } from "@redux/app/globalSlice";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import Title from "antd/es/skeleton/Title";
import { CalendarOutlined } from "@ant-design/icons";
import PrescriptionPrint from "../TemplatePrint/PrescriptionPrint";
import { fetchWorkScheduleByDoctor } from "services/workSchedule.api";
import { fetchPriceByDepartment } from "services/priceList.api";
import { fetchAllImagingDiagnosticCategories } from "services/imagingDiagnosticCategory.api";
import { fetchAllLaboratoryTestItems } from "services/laboratoryTestItem.api";
import { fetchListMedication } from "services/medication";
import { fetchLabTestCategory } from "services/labTestCategory.api";
import {
  guiChiDinhCanLamSang,
  handleCreateAppointment,
  updateMedicalExaminationResult,
} from "services/medicationRecord.api";
import {
  sendAppointmentConfirmationEmail,
  sendEmailResultAppointment,
} from "services/email.api";
import { fetchMedicalExaminationById } from "../../../services/medicationRecord.api";
const { TabPane } = Tabs;
const { Option } = Select;

const ModalMedicalExamination = ({
  isModalOpen,
  setIsModalOpen,
  editingRecord,
  setEditingRecord,
}) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isloading, setIsLoading] = useState(false);
  const [danhMucXetNghiem, setDanhMucXetNghiem] = useState([]);
  const [danhMucChanDoanHinhAnh, setDanhMucChanDoanHinhAnh] = useState([]);
  const [ketQuaXetNghiem, setKetQuaXetNghiem] = useState([]);
  const [isSendingCLS, setIsSendingCLS] = useState(false);
  const [henTaiKham, setHenTaiKham] = useState(false);
  const [taiKhamInfo, setTaiKhamInfo] = useState({
    date: null,
    hinhThuc: "offline",
    timeSlot: "",
    reason: "Tái khám theo chỉ định",
  });
  const [priceList, setPriceList] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listMedication, setListMedication] = useState([]);
  const [selected, setSelected] = useState({
    date: null,
    hinhThuc: "offline",
    timeSlot: "",
  });

  const printRef = useRef();

  const [prescriptionData, setPrescriptionData] = useState({
    patientName: "",
    patientDOB: "",
    gender: "",
    doctorName: "",
    department: "",
    date: "",
    items: [],
    totalPrice: 0,
  });
  console.log("Editing Record:", editingRecord);

  const fetchDoctorSchedule = async (doctorId) => {
    setLoading(true);
    try {
      const res = await fetchWorkScheduleByDoctor(doctorId);
      // console.log("API Work Schedule:", res.data); // log trực tiếp từ API
      setSchedule(res.data || []);

      const priceRes = await fetchPriceByDepartment(
        editingRecord.departmentId._id
      );
      setPriceList(priceRes.data || []);
    } catch (error) {
      console.error("Error fetching doctor schedule:", error);
    } finally {
      setLoading(false);
    }
  };

  // Chỉ gọi API khi doctorId có
  useEffect(() => {
    if (!editingRecord?.doctorId?._id) return;
    fetchDoctorSchedule(editingRecord.doctorId._id);
  }, [editingRecord?.doctorId?._id]);

  // Ngày hiện tại + 3 ngày
  const todayPlus3 = moment().add(3, "days").startOf("day");

  // Lấy các ngày từ lịch bác sĩ hợp lệ
  const availableDates = schedule
    .map((s) => moment(s.date))
    .filter((m) => m.isSameOrAfter(todayPlus3, "day"))
    .map((m) => m.toDate());

  console.log("Schedule:", schedule);
  console.log("Available dates:", availableDates);

  // Format ngày tái khám đã chọn
  const taiKhamDateStr = taiKhamInfo.date
    ? moment(taiKhamInfo.date).format("YYYY-MM-DD")
    : null;

  // Lọc slot theo ngày và hình thức
  const availableSlots = (
    schedule.find((s) => moment(s.date).format("YYYY-MM-DD") === taiKhamDateStr)
      ?.slots || []
  ).filter((slot) => slot.examinationType === taiKhamInfo.hinhThuc);

  const handleDateChange = (date) => {
    setSelected((prev) => ({ ...prev, date }));
  };

  const fetchDanhMucData = async () => {
    try {
      const [xetNghiemRes, chanDoanRes] = await Promise.all([
        fetchLabTestCategory(),
        fetchAllImagingDiagnosticCategories(),
      ]);
      setDanhMucXetNghiem(xetNghiemRes.data);
      setDanhMucChanDoanHinhAnh(chanDoanRes.data);
      console.log("Fetched Lab Test Categories:", xetNghiemRes);
    } catch (error) {
      notification.error({
        message: "Lỗi tải danh mục",
        description: "Không thể tải danh mục xét nghiệm và chẩn đoán hình ảnh.",
      });
    }
  };

  useEffect(() => {
    fetchDanhMucData();
  }, []);

  const fetchMedications = async () => {
    try {
      const res = await fetchListMedication();
      console.log("Fetched medications:", res.data);
      setListMedication(res.data || []);
    } catch (error) {
      console.error("Error fetching medications:", error);
    }
  };

  useEffect(() => {
    fetchMedications();
  }, []);

  useEffect(() => {
    if (editingRecord) {
      const formattedDate = editingRecord?.scheduledDate
        ? new Date(editingRecord.scheduledDate).toLocaleDateString("vi-VN")
        : "";

      const formatNgaySinh = editingRecord?.patientProfileId?.dateOfBirth
        ? new Date(
            editingRecord.patientProfileId.dateOfBirth
          ).toLocaleDateString("vi-VN")
        : "";

      const formatAddress = (address) => {
        if (!address) return "";
        const { streetDetail, ward, district, province } = address;
        return [streetDetail, ward, district, province]
          .filter(Boolean)
          .join(", ");
      };

      const initValues = {
        id: editingRecord._id,
        hoTen: editingRecord?.patientProfileId?.fullName || "",
        khungGio: editingRecord?.scheduledTimeSlot || "",
        gioiTinh: editingRecord?.patientProfileId?.gender ? "Nữ" : "Nam",
        danToc: editingRecord?.patientProfileId?.ethnicity || "",
        diaChi: formatAddress(editingRecord?.patientProfileId?.address),
        dienThoai: editingRecord?.patientProfileId?.phoneNumber || "",
        ngaySinh: formatNgaySinh,
        ngayKham: formattedDate,
        vitalSigns: {
          heartRate: editingRecord?.vitalSigns?.heartRate || null,
          bloodPressure: editingRecord?.vitalSigns?.bloodPressure || "",
          temperature: editingRecord?.vitalSigns?.temperature || null,
          respiratoryRate: editingRecord?.vitalSigns?.respiratoryRate || null,
          weight: editingRecord?.vitalSigns?.weight || null,
          height: editingRecord?.vitalSigns?.height || null,
          drugAllergy: editingRecord?.vitalSigns?.drugAllergy || "",
        },

        tienSu: editingRecord?.pastMedicalHistory || "",
        chuanDoan: editingRecord?.diagnosis || "",
        ketLuan: editingRecord?.conclusion || "",
        doctorInstructions: editingRecord?.doctorInstructions || "",
        donThuoc:
          editingRecord?.prescriptionId?.items?.map((item) => ({
            medicationId: item.medication?._id || "",
            dosage: item.dosage,
            frequency: item.frequency,
            duration: item.duration,
            instructions: item.instructions,
          })) || [],
      };
      form.setFieldsValue(initValues);
    }
  }, [editingRecord]);

  const handleSendCLSRequest = async () => {
    try {
      setIsSendingCLS(true);
      const values = form.getFieldsValue([
        "deXuatXetNghiem",
        "deXuatChanDoanHinhAnh",
      ]);

      const xetNghiem = (values.deXuatXetNghiem || []).flatMap((item) =>
        (item.name || [])
          .map((id) => {
            const found = danhMucXetNghiem.find((x) => x._id === id);
            return found
              ? {
                  id: found._id,
                  name: found.name,
                  group: found.group,
                  unit: found.unit,
                  referenceValue: found.referenceValue,
                }
              : null;
          })
          .filter(Boolean)
      );

      const chanDoanHinhAnh = (values.deXuatChanDoanHinhAnh || []).flatMap(
        (item) =>
          (item.name || [])
            .map((id) => {
              const found = danhMucChanDoanHinhAnh.find((x) => x._id === id);
              return found ? { id: found._id } : null;
            })
            .filter(Boolean)
      );

      const res = await guiChiDinhCanLamSang({
        appointmentId: editingRecord._id,
        xetNghiem,
        chanDoanHinhAnh,
      });

      if (!res || res.success === false) {
        throw new Error(res?.message || "Lỗi không xác định từ server");
      }

      form.resetFields(["deXuatXetNghiem", "deXuatChanDoanHinhAnh"]);
      message.success("Đã gửi yêu cầu cận lâm sàng!");

      const updated = await fetchMedicalExaminationById(
        fetchMedicalExaminationById._id
      );
      if (updated?.data) {
        setEditingRecord(updated.data);
      }
    } catch (error) {
      notification.error({
        message: "Gửi yêu cầu thất bại",
        description: error.message || "Lỗi hệ thống",
      });
    } finally {
      setIsSendingCLS(false);
    }
  };

  const handleSubmit = async (values) => {
    try {
      setIsLoading(true);

      // 1. Cập nhật kết quả khám
      const updatePayload = {
        pastMedicalHistory: values.tienSu,
        diagnosis: values.chuanDoan,
        conclusion: values.ketLuan,
        doctorInstructions: values.doctorInstructions,
        prescriptionItems: values.donThuoc || [],
        vitalSigns: values.vitalSigns || {},
      };

      const resUpdate = await updateMedicalExaminationResult(
        editingRecord?._id,
        updatePayload
      );

      if (!resUpdate || resUpdate.success === false) {
        throw new Error(resUpdate?.message || "Lỗi không xác định từ server");
      }

      // 2. Gửi email kết quả khám
      await sendEmailResultAppointment({
        email: editingRecord?.patientProfileId?.email,
        hoTenBN: editingRecord?.patientProfileId?.fullName,
        tenBacSi: editingRecord?.doctorId?.fullName,
        khoa: editingRecord?.departmentId?.name || "Chưa xác định",
        ngayKham: editingRecord?.scheduledDate
          ? new Date(editingRecord.scheduledDate).toLocaleDateString("vi-VN")
          : "Chưa xác định",
        gioKham: editingRecord?.scheduledTimeSlot || "Chưa xác định",
        hinhThucKham: editingRecord?.appointmentType || "Khám trực tiếp",
        soThuTu: editingRecord?.queueNumber || "Chưa xác định",
        lyDoKham: editingRecord?.reasonForVisit || "Chưa xác định",
        tienSu: values.tienSu || "Chưa xác định",
        chuanDoan: values.chuanDoan || "Chưa xác định",
        ketLuan: values.ketLuan || "Chưa xác định",
        huongDan: values.doctorInstructions || "Chưa xác định",
        donThuoc: values.donThuoc || [],
      });

      // 3. Nếu có hẹn tái khám → tạo lịch mới
      if (henTaiKham) {
        if (!taiKhamInfo.date || !taiKhamInfo.timeSlot) {
          throw new Error("Vui lòng chọn ngày và khung giờ tái khám");
        }

        const priceObj =
          priceList.find((p) => p.examinationType === taiKhamInfo.hinhThuc) ||
          {};
        const price = priceObj.price || 0;
        const amountpaid = Math.floor(price * 0.3);

        const appointmentPayload = {
          patientProfileId: editingRecord.patientProfileId._id,
          patientId: editingRecord.patientId,
          doctorId: editingRecord.doctorId._id,
          scheduledDate: moment(taiKhamInfo.date).format("YYYY-MM-DD"),
          scheduledTimeSlot: taiKhamInfo.timeSlot,
          reasonForVisit: "Tái khám",
          paymentMethod: "cash",
          price,
          amountpaid,
          consultationType: taiKhamInfo.hinhThuc,
          departmentId: editingRecord.departmentId._id,
        };

        const resAppointment = await handleCreateAppointment(
          appointmentPayload
        );
        const newAppointment = resAppointment?.data;

        // Gửi email xác nhận lịch tái khám
        await sendAppointmentConfirmationEmail({
          email: editingRecord?.patientProfileId?.email,
          hoTen: editingRecord?.patientProfileId?.fullName,
          ngayKham: moment(taiKhamInfo.date).format("DD/MM/YYYY"),
          gioKham: taiKhamInfo.timeSlot,
          hinhThucKham:
            taiKhamInfo.hinhThuc === "online"
              ? "Khám online"
              : "Khám tại bệnh viện",
          tenBacSi: editingRecord?.doctorId?.fullName,
          khoa: editingRecord?.departmentId?.name || "Chưa rõ",
          diaChi: newAppointment?.clinicAddress || "Chưa rõ",
          soThuTu: newAppointment?.queueNumber || "N/A",
          giaKham: newAppointment.price,
          daThanhToan: newAppointment.amount,
          soTienConLai: newAppointment.price - newAppointment.amount,
        });
      }

      message.success("Cập nhật kết quả khám bệnh thành công!");
      dispatch(triggerReloadMedicalData());
      setIsModalOpen(false);
      navigate("/doctor");
    } catch (err) {
      notification.error({
        message: "Cập nhật thất bại",
        description:
          err?.response?.data?.message || err.message || "Lỗi hệ thống",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintPrescription = useReactToPrint({
    contentRef: printRef,
  });

  const onPrint = () => {
    const values = form.getFieldsValue();

    const mappedData = {
      patientName:
        editingRecord?.patientProfileId?.fullName || "Không xác định",
      diagnosis: values.chuanDoan || editingRecord?.diagnosis || "Không rõ",
      doctorInstructions: values.doctorInstructions || "",
      patientDOB: editingRecord?.patientProfileId?.dateOfBirth
        ? new Date(
            editingRecord.patientProfileId.dateOfBirth
          ).toLocaleDateString("vi-VN")
        : "Không rõ",
      gender: editingRecord?.patientProfileId?.gender ? "Nữ" : "Nam",
      doctorName: editingRecord?.doctorId?.fullName || "Không rõ",
      department: editingRecord?.departmentId?.name || "Không rõ",
      date: new Date().toLocaleDateString("vi-VN"),

      items: (values.donThuoc || []).map((item) => {
        const med =
          listMedication.find((m) => m._id === item.medicationId) || {};
        return {
          medication: {
            name: med.name || "Không xác định",
            price: med.salePrice || 0,
            unit: med.unit || "",
          },
          dosage: item.dosage,
          frequency: item.frequency,
          duration: item.duration,
          instructions: item.instructions,
          quantity: item.frequency * item.duration,
        };
      }),

      totalPrice: (values.donThuoc || []).reduce((sum, item) => {
        const med = listMedication.find((m) => m._id === item.medicationId);
        return sum + (med?.price || 0) * (item.frequency * item.duration);
      }, 0),
    };

    // Cập nhật state và in
    setPrescriptionData(mappedData);
    setTimeout(() => {
      handlePrintPrescription();
    }, 0);
  };

  const columnsKetQuaXN = [
    {
      title: "Tên xét nghiệm",
      dataIndex: ["laboratoryTestCategoryId", "name"],
    },
    {
      title: "Nhóm",
      dataIndex: ["laboratoryTestCategoryId", "group"],
    },
    {
      title: "Giá trị tham chiếu",
      dataIndex: ["laboratoryTestCategoryId", "referenceRange"],
    },
    {
      title: "Đơn vị",
      dataIndex: ["laboratoryTestCategoryId", "unit"],
    },
    {
      title: "Kết quả",
      dataIndex: "result",
      key: "result",
      width: 120,
      render: (value) => (
        <span
          style={{
            fontWeight: value && value !== "Âm tính" ? "bold" : "normal",
          }}
        >
          {value || "—"}
        </span>
      ),
    },

    {
      title: "Ghi chú",
      dataIndex: "note",
      key: "note",
      width: 220,
      render: (text) => (text ? text : "—"),
    },
  ];

  const columnsKetQuaCDHA = [
    {
      title: "Tên chỉ định",
      dataIndex: ["imagingCategoryId", "name"],
      key: "name",
    },
    {
      title: "Phương pháp",
      dataIndex: ["imagingCategoryId", "modality"],
      key: "modality",
    },
    {
      title: "Vùng cơ thể",
      dataIndex: ["imagingCategoryId", "bodyPart"],
      key: "bodyPart",
    },
    {
      title: "Chẩn đoán",
      dataIndex: "diagnosis",
      key: "diagnosis",
    },
    {
      title: "Kết luận",
      dataIndex: "conclusion",
      key: "conclusion",
    },
    {
      title: "Hình ảnh",
      dataIndex: "images",
      key: "images",
      render: (images) =>
        images && images.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {images.map((img, idx) => (
              <a
                key={idx}
                href={img}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#1890ff" }}
              >
                Ảnh {idx + 1}
              </a>
            ))}
          </div>
        ) : (
          "Không có"
        ),
    },
    {
      title: "Ngày thực hiện",
      dataIndex: "performedAt",
      key: "performedAt",
      render: (date) =>
        date ? new Date(date).toLocaleString("vi-VN") : "Chưa thực hiện",
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const map = {
          pending_RESULT: "Chờ kết quả",
          completed: "Hoàn thành",
          canceled: "Hủy",
        };
        return map[status] || status;
      },
    },
  ];

  return (
    <Modal
      open={isModalOpen}
      onCancel={() => setIsModalOpen(false)}
      footer={null}
      width={1200}
      bodyStyle={{
        maxHeight: "85vh",
        overflowX: "hidden",
        overflowY: "auto",
        margin: 10,
      }}
      style={{ top: 20, alignItems: "center" }}
    >
      {/* HEADER */}
      <div
        style={{
          position: "sticky",
          top: 0,
          background: "#fff",
          zIndex: 2,
          textAlign: "center",
          marginBottom: 16,
          paddingBottom: 8,
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        {" "}
        <h4 style={{ fontWeight: "bold", marginBottom: 4 }}>PHIẾU KHÁM BỆNH</h4>
        <div style={{ fontSize: 14, color: "#666" }}>
          {editingRecord?.patientProfileId?.fullName} —{" "}
          {editingRecord?.queueNumber
            ? `STT: ${editingRecord.queueNumber}`
            : "Không có STT"}
        </div>
      </div>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Tabs
          defaultactiveKey="1"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 2,
            background: "#fff",
          }}
        >
          {/* TAB 1 - KHÁM & ĐỀ XUẤT */}
          <TabPane tab="Thông tin & Khám lâm sàng" key="1">
            {/* THÔNG TIN BỆNH NHÂN */}
            <Divider orientation="left">Thông tin bệnh nhân</Divider>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Họ và tên bệnh nhân" name="hoTen">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Giới tính" name="gioiTinh">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Ngày sinh" name="ngaySinh">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item label="Dân tộc" name="danToc">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item label="Số điện thoại" name="dienThoai">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={16}>
                <Form.Item label="Địa chỉ" name="diaChi">
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>

            {/* THÔNG TIN KHÁM */}
            <Divider orientation="left">Thông tin khám</Divider>
            <Row gutter={16}>
              <Col span={4}>
                <Form.Item label="Ngày khám" name="ngayKham">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Khung giờ khám" name="khungGio">
                  <Input disabled />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Lý do khám" name="lyDoKham">
                  <Input.TextArea
                    rows={2}
                    defaultValue={editingRecord?.reasonForVisit}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Tiền sử bệnh"
                  name="tienSu"
                  rules={[
                    { required: true, message: "Vui lòng nhập tiền sử bệnh!" },
                  ]}
                >
                  <Input.TextArea rows={2} />
                </Form.Item>
              </Col>
              <Col span={24}>
                <Form.Item
                  label="Chẩn đoán ban đầu"
                  name="chuanDoan"
                  rules={[
                    { required: true, message: "Vui lòng nhập chẩn đoán!" },
                  ]}
                >
                  <Input.TextArea rows={2} />
                </Form.Item>
              </Col>
            </Row>

            {/* KHÁM LÂM SÀNG */}
            <Divider orientation="left">Khám lâm sàng</Divider>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Nhịp tim (bpm)"
                  name={["vitalSigns", "heartRate"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập nhịp tim" },
                    {
                      type: "number",
                      min: 30,
                      max: 220,
                      message: "Nhịp tim không hợp lệ (30–220)",
                    },
                  ]}
                >
                  <InputNumber style={{ width: "100%" }} placeholder="VD: 80" />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="Huyết áp (mmHg)"
                  name={["vitalSigns", "bloodPressure"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập huyết áp" },
                    {
                      pattern: /^\d{2,3}\/\d{2,3}$/,
                      message: "Định dạng đúng: 120/80",
                    },
                  ]}
                >
                  <Input placeholder="VD: 120/80" />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="Nhiệt độ (°C)"
                  name={["vitalSigns", "temperature"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập nhiệt độ" },
                    {
                      type: "number",
                      min: 30,
                      max: 45,
                      message: "Nhiệt độ không hợp lệ (30–45°C)",
                    },
                  ]}
                >
                  <InputNumber
                    style={{ width: "100%" }}
                    placeholder="VD: 36.5"
                  />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="Nhịp thở (lần/phút)"
                  name={["vitalSigns", "respiratoryRate"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập nhịp thở" },
                    {
                      type: "number",
                      min: 5,
                      max: 60,
                      message: "Nhịp thở không hợp lệ (5–60)",
                    },
                  ]}
                >
                  <InputNumber style={{ width: "100%" }} placeholder="VD: 18" />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="Cân nặng (kg)"
                  name={["vitalSigns", "weight"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập cân nặng" },
                    {
                      type: "number",
                      min: 1,
                      max: 300,
                      message: "Cân nặng không hợp lệ (1–300kg)",
                    },
                  ]}
                >
                  <InputNumber style={{ width: "100%" }} placeholder="VD: 60" />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="Chiều cao (cm)"
                  name={["vitalSigns", "height"]}
                  rules={[
                    { required: true, message: "Vui lòng nhập chiều cao" },
                    {
                      type: "number",
                      min: 30,
                      max: 250,
                      message: "Chiều cao không hợp lệ (30–250cm)",
                    },
                  ]}
                >
                  <InputNumber
                    style={{ width: "100%" }}
                    placeholder="VD: 170"
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item
                  label="Dị ứng thuốc"
                  name={["vitalSigns", "drugAllergy"]}
                >
                  <Input.TextArea
                    rows={2}
                    placeholder="Ghi rõ loại thuốc dị ứng (nếu có)"
                  />
                </Form.Item>
              </Col>
            </Row>
          </TabPane>

          <TabPane tab="Đề xuất & Kết quả cận lâm sàng" key="2">
            <Divider orientation="left">Đề xuất cận lâm sàng</Divider>
            {/* Danh sách đề xuất xét nghiệm */}
            <Col span={24}>
              <h6 style={{ marginTop: 16, marginBottom: 8 }}>
                Đề xuất xét nghiệm
              </h6>
              <Form.List name="deXuatXetNghiem">
                {(fields, { add, remove }) => (
                  <>
                    <Button
                      onClick={() => add()}
                      icon={<FaPlus />}
                      block
                      style={{ marginBottom: 10 }}
                    >
                      Thêm xét nghiệm
                    </Button>
                    {fields.map(({ key, name, ...restField }) => (
                      <Card key={key} size="small" style={{ marginBottom: 10 }}>
                        <Row gutter={16}>
                          {/* Chọn nhóm */}
                          <Col span={8}>
                            <Form.Item
                              {...restField}
                              name={[name, "group"]}
                              label="Nhóm xét nghiệm"
                              rules={[{ required: true }]}
                            >
                              <Select
                                placeholder="Chọn nhóm"
                                onChange={() =>
                                  form.setFieldsValue({
                                    deXuatXetNghiem: form
                                      .getFieldValue("deXuatXetNghiem")
                                      .map((item, idx) =>
                                        idx === name
                                          ? { group: item.group }
                                          : item
                                      ),
                                  })
                                }
                              >
                                {[
                                  ...new Set(
                                    danhMucXetNghiem.map((x) => x.group)
                                  ),
                                ].map((group) => (
                                  <Select.Option key={group} value={group}>
                                    {group}
                                  </Select.Option>
                                ))}
                              </Select>
                            </Form.Item>
                          </Col>

                          {/* Chọn tên xét nghiệm */}
                          <Col span={10}>
                            <Form.Item
                              {...restField}
                              name={[name, "name"]}
                              label="Tên xét nghiệm"
                              // rules={[{ required: true }]}
                            >
                              <Select
                                placeholder="Chọn xét nghiệm"
                                mode="multiple"
                              >
                                {danhMucXetNghiem
                                  .filter(
                                    (item) =>
                                      item.group ===
                                      form.getFieldValue([
                                        "deXuatXetNghiem",
                                        name,
                                        "group",
                                      ])
                                  )
                                  .map((item) => (
                                    <Select.Option
                                      key={item._id}
                                      value={item._id}
                                    >
                                      {item.name}
                                    </Select.Option>
                                  ))}
                              </Select>
                            </Form.Item>
                          </Col>

                          <Col
                            span={2}
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <Button
                              type="text"
                              danger
                              icon={<FaTrashAlt />}
                              onClick={() => remove(name)}
                            />
                          </Col>
                        </Row>
                      </Card>
                    ))}
                  </>
                )}
              </Form.List>
            </Col>

            {/* Danh sách đề xuất chẩn đoán hình ảnh */}
            <Col span={24} style={{ marginTop: 16 }}>
              <h6>Đề xuất chẩn đoán hình ảnh</h6>
              <Form.List name="deXuatChanDoanHinhAnh">
                {(fields, { add, remove }) => (
                  <>
                    <Button
                      onClick={() => add()}
                      icon={<FaPlus />}
                      block
                      style={{ marginBottom: 10 }}
                    >
                      Thêm chẩn đoán hình ảnh
                    </Button>
                    {fields.map(({ key, name, ...restField }) => (
                      <Card key={key} size="small" style={{ marginBottom: 10 }}>
                        <Row gutter={16}>
                          <Col span={20}>
                            <Form.Item
                              {...restField}
                              name={[name, "name"]}
                              label="Tên chẩn đoán hình ảnh"
                            >
                              <Select
                                placeholder="Chọn chẩn đoán hình ảnh"
                                mode="multiple"
                              >
                                {danhMucChanDoanHinhAnh.map((item) => (
                                  <Select.Option
                                    key={item._id}
                                    value={item._id}
                                  >
                                    {item.name}
                                  </Select.Option>
                                ))}
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col
                            span={2}
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <Button
                              type="text"
                              danger
                              icon={<FaTrashAlt />}
                              onClick={() => remove(name)}
                            />
                          </Col>
                        </Row>
                      </Card>
                    ))}
                  </>
                )}
              </Form.List>
            </Col>
            <Col span={24} style={{ textAlign: "center", marginTop: 10 }}>
              <Button
                type="primary"
                style={{ width: "auto" }}
                onClick={handleSendCLSRequest}
                loading={isSendingCLS}
              >
                Gửi yêu cầu cận lâm sàng
              </Button>
            </Col>

            <Divider orientation="left">Đề xuất đã chỉ định</Divider>

            <Table
              columns={[
                {
                  title: "Nhóm",
                  dataIndex: ["laboratoryTestCategoryId", "group"],
                  key: "group",
                },
                {
                  title: "Tên xét nghiệm",
                  dataIndex: ["laboratoryTestCategoryId", "name"],
                  key: "name",
                },
                {
                  title: "Trạng thái",
                  dataIndex: "status",
                  key: "status",
                },
              ]}
              dataSource={
                editingRecord?.labTestOrders?.flatMap((phieu) =>
                  phieu?.testItems?.map((item) => ({
                    ...item,
                    key: item._id,
                    status: phieu.status,
                  }))
                ) || []
              }
              pagination={false}
              size="small"
              bordered
              style={{ marginBottom: 16 }}
            />

            {/* Bảng chẩn đoán hình ảnh cũ */}
            <Table
              columns={[
                {
                  title: "Tên CĐHA",
                  dataIndex: ["imagingCategoryId", "name"],
                  key: "name",
                },
                {
                  title: "Trạng thái",
                  dataIndex: "status",
                  key: "status",
                },
              ]}
              dataSource={
                editingRecord?.imagingOrders?.flatMap((phieu) =>
                  phieu?.imagingItems?.map((item) => ({
                    ...item,
                    key: item._id,
                    status: phieu.status,
                  }))
                ) || []
              }
              pagination={false}
              size="small"
              bordered
            />

            <Divider orientation="left" style={{ marginTop: 20 }}>
              Kết quả cận lâm sàng
            </Divider>

            <Table
              columns={columnsKetQuaXN}
              dataSource={(editingRecord?.labTestOrders ?? []).flatMap(
                (phieu) =>
                  (phieu?.testItems ?? []).map((item) => ({
                    ...item,
                    key: item._id,
                  }))
              )}
              pagination={false}
              size="small"
              bordered
            />

            <Table
              columns={columnsKetQuaCDHA}
              dataSource={(editingRecord?.imagingOrders ?? []).flatMap(
                (phieu) =>
                  (phieu?.imagingItems ?? []).map((item) => ({
                    ...item,
                    key: item._id,
                    status: phieu.status,
                  }))
              )}
              pagination={false}
              size="small"
              bordered
            />
          </TabPane>

          <TabPane tab="Kết luận & Hướng điều trị" key="3">
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item
                  label="Kết luận"
                  name="ketLuan"
                  rules={[
                    { required: true, message: "Vui lòng nhập kết luận khám!" },
                  ]}
                >
                  <Input.TextArea rows={3} />
                </Form.Item>
              </Col>
              {/* <Col span={12}>
                <Form.Item
                  label="Khuyến nghị theo dõi / tái khám"
                  name="theoDoi"
                >
                  <Input.TextArea rows={3} />
                </Form.Item>
              </Col> */}

              <Divider orientation="left" style={{ marginTop: 20 }}>
                Đơn thuốc
              </Divider>
              <Col span={24}>
                <Form.List name="donThuoc">
                  {(fields, { add, remove }) => (
                    <>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: 10,
                          gap: "10px",
                        }}
                      >
                        <Button
                          onClick={() => add()}
                          icon={<FaPlus />}
                          style={{ flex: 1 }}
                        >
                          Thêm thuốc
                        </Button>

                        <Button
                          type="primary"
                          icon={<FaPrint />}
                          onClick={onPrint}
                          style={{
                            flex: 1,
                            padding: "0 16px",
                            fontSize: "14px",
                            borderRadius: "6px",
                          }}
                        >
                          In đơn thuốc
                        </Button>
                      </div>

                      {/* Component in ẩn */}
                      <div style={{ display: "none" }}>
                        <PrescriptionPrint
                          ref={printRef}
                          data={prescriptionData}
                        />
                      </div>
                      {fields.map(({ key, name, ...restField }) => (
                        <Card
                          key={key}
                          size="small"
                          style={{ marginBottom: 10 }}
                        >
                          <Row gutter={16}>
                            {/* --- TÊN THUỐC: dùng Select search --- */}
                            <Col span={6}>
                              <Form.Item
                                {...restField}
                                name={[name, "medicationId"]}
                                label="Tên thuốc"
                                rules={[{ required: true }]}
                              >
                                <Select
                                  showSearch
                                  placeholder="Chọn thuốc"
                                  optionFilterProp="children"
                                  filterOption={(input, option) =>
                                    (option?.children ?? "")
                                      .toLowerCase()
                                      .includes(input.toLowerCase())
                                  }
                                >
                                  {listMedication.map((med) => (
                                    <Select.Option
                                      key={med._id}
                                      value={med._id}
                                    >
                                      {med.name}
                                    </Select.Option>
                                  ))}
                                </Select>
                              </Form.Item>
                            </Col>

                            {/* --- LIỀU LƯỢNG --- */}
                            <Col span={4}>
                              <Form.Item
                                {...restField}
                                name={[name, "dosage"]}
                                label="Liều lượng"
                                rules={[{ required: true }]}
                              >
                                <Input />
                              </Form.Item>
                            </Col>

                            {/* --- LẦN/NGÀY --- */}
                            <Col span={4}>
                              <Form.Item
                                {...restField}
                                name={[name, "frequency"]}
                                label="Lần/ngày"
                                rules={[{ required: true }]}
                              >
                                <InputNumber min={1} />
                              </Form.Item>
                            </Col>

                            {/* --- SỐ NGÀY --- */}
                            <Col span={4}>
                              <Form.Item
                                {...restField}
                                name={[name, "duration"]}
                                label="Số ngày"
                                rules={[{ required: true }]}
                              >
                                <InputNumber min={1} />
                              </Form.Item>
                            </Col>

                            {/* --- GHI CHÚ --- */}
                            <Col span={5}>
                              <Form.Item
                                {...restField}
                                name={[name, "instructions"]}
                                label="Ghi chú"
                              >
                                <Input />
                              </Form.Item>
                            </Col>

                            {/* --- XÓA --- */}
                            <Col
                              span={1}
                              style={{ display: "flex", alignItems: "center" }}
                            >
                              <Button
                                type="text"
                                danger
                                icon={<FaTrashAlt />}
                                onClick={() => remove(name)}
                              />
                            </Col>
                          </Row>
                        </Card>
                      ))}
                    </>
                  )}
                </Form.List>
              </Col>
              <Divider orientation="left" style={{ marginTop: 20 }}>
                Lời dặn của bác sĩ
              </Divider>
              <Col span={24}>
                <Form.Item name="doctorInstructions" label="">
                  <Input.TextArea
                    rows={3}
                    placeholder="Nhập lời dặn của bác sĩ..."
                  />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Checkbox
                  checked={henTaiKham}
                  onChange={(e) => setHenTaiKham(e.target.checked)}
                >
                  Hẹn khám lại
                </Checkbox>
              </Col>

              <Col span={24}>
                {henTaiKham && (
                  <div
                    style={{
                      marginTop: 16,
                      border: "1px solid #eee",
                      padding: 12,
                    }}
                  >
                    <Row gutter={16}>
                      {/* Date Picker chọn ngày tái khám */}
                      <Col span={12}>
                        <span>Chọn ngày tái khám:</span>
                        <DatePicker
                          selected={taiKhamInfo.date}
                          onChange={(date) =>
                            setTaiKhamInfo((prev) => ({
                              ...prev,
                              date: date,
                              timeSlot: "",
                            }))
                          }
                          includeDates={availableDates}
                          placeholderText="Chọn ngày tái khám"
                          className="custom-datepicker"
                          showYearDropdown
                          scrollableMonthYearDropdown
                          showMonthDropdown
                          dropdownMode="select"
                          showPopperArrow={false}
                          customInput={
                            <Input
                              prefix={<CalendarOutlined />}
                              style={{ width: "100%" }}
                            />
                          }
                        />
                      </Col>

                      {/* Chọn hình thức khám */}
                      <Col span={12}>
                        <span>Chọn hình thức khám: </span>
                        <Radio.Group
                          value={taiKhamInfo.hinhThuc}
                          onChange={(e) =>
                            setTaiKhamInfo((prev) => ({
                              ...prev,
                              hinhThuc: e.target.value,
                              timeSlot: "",
                            }))
                          }
                          style={{ marginTop: 8 }}
                          buttonStyle="solid"
                        >
                          <Radio.Button value="offline">
                            Khám tại bệnh viện
                          </Radio.Button>
                          <Radio.Button value="online">
                            Khám trực tuyến
                          </Radio.Button>
                        </Radio.Group>
                      </Col>
                    </Row>

                    {/* Danh sách khung giờ */}
                    <div style={{ marginTop: 12 }}>
                      <Title level={5}>Chọn khung giờ</Title>

                      <Space wrap>
                        {availableSlots.length > 0 ? (
                          availableSlots.map((slot) => {
                            const isBooked = slot.status === "booked";
                            const isSelected =
                              taiKhamInfo.timeSlot ===
                              slot.timeSlotId.timeRange;

                            return (
                              <Button
                                key={slot._id}
                                type={isSelected ? "primary" : "default"}
                                disabled={isBooked}
                                onClick={() =>
                                  setTaiKhamInfo((prev) => ({
                                    ...prev,
                                    timeSlot: slot.timeSlotId.timeRange,
                                  }))
                                }
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  width: 100,
                                  height: 50,
                                  lineHeight: 1.2,
                                  textAlign: "center",
                                  padding: "4px",
                                }}
                              >
                                <span>{slot.timeSlotId.timeRange}</span>
                                {isBooked && (
                                  <span
                                    style={{
                                      fontSize: 11,
                                      color: "#ff4d4f",
                                      marginTop: 2,
                                    }}
                                  >
                                    (Hết slot)
                                  </span>
                                )}
                              </Button>
                            );
                          })
                        ) : (
                          <p style={{ color: "red", marginTop: 8 }}>
                            Không có slot nào
                          </p>
                        )}
                      </Space>
                    </div>
                  </div>
                )}
              </Col>
            </Row>
            {/* Footer nút */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "12px",
                marginTop: 24,
              }}
            >
              <Button
                onClick={() => setIsModalOpen(false)}
                style={{
                  padding: "0 16px", // gọn hơn
                  height: 36, // thấp hơn chút
                  fontSize: 15, // chữ vừa
                }}
              >
                Hủy
              </Button>

              <Button
                loading={isloading}
                type="primary"
                icon={<FaSave />}
                onClick={() => form.submit()}
                style={{
                  padding: "0 16px", // gọn hơn
                  height: 36,
                  fontSize: 15,
                }}
              >
                Lưu lại
              </Button>
            </div>
          </TabPane>
        </Tabs>
      </Form>
    </Modal>
  );
};

export default ModalMedicalExamination;
