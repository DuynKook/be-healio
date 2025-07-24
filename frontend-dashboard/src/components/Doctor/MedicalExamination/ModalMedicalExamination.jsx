import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  notification,
  Row,
  Modal,
  Card,
} from "antd";
import { useEffect, useState } from "react";
import { FaSave, FaTrashAlt, FaPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import {
  updateMedicalExaminationResult,
  sendEmailResultAppointment,
} from "services/doctor/doctors.services";
import { triggerReloadMedicalData } from "@redux/app/globalSlice";
import { useDispatch } from "react-redux";

const ModalMedicalExamination = ({
  isModalOpen,
  setIsModalOpen,
  editingRecord,
}) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isloading, setIsLoading] = useState(false);

  useEffect(() => {
    if (editingRecord) {
      const formattedDate = editingRecord?.scheduledDate
        ? new Date(editingRecord.scheduledDate).toLocaleDateString("vi-VN") // -> 23/07/2025
        : "";

      const initValues = {
        id: editingRecord._id,
        hoTen: editingRecord?.patientProfileId?.fullName || "",
        khungGio: editingRecord?.scheduledTimeSlot || "",
        ngayKham: formattedDate,
        tienSu: editingRecord?.passMedicalHistory || "",
        chuanDoan: editingRecord?.diagnosis || "",
        ketLuan: editingRecord?.conclusion || "",
        donThuoc:
          editingRecord?.prescriptionId?.items?.map((item) => ({
            tenThuoc: item.medication.name,
            lieuLuong: item.dosage,
            soLanDungTrongNgay: parseInt(item.frequency),
            soNgayDung: parseInt(item.duration),
            ghiChu: item.instructions,
          })) || [],
      };
      form.setFieldsValue(initValues);
    }
  }, [editingRecord]);

  const handleSubmit = async (values) => {
    try {
      setIsLoading(true);
      // 1. Chuẩn bị payload cập nhật kết quả
      const payload = {
        diagnosis: values.chuanDoan,
        conclusion: values.ketLuan,
        prescriptionItems: values.donThuoc || [],
      };

      // 2. Gọi API cập nhật kết quả khám
      const res = await updateMedicalExaminationResult(
        editingRecord._id,
        payload
      );

      if (!res || res.success === false) {
        throw new Error(res?.message || "Lỗi không xác định từ server");
      }

      // 3. Gửi email thông báo kết quả khám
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
        donThuoc: values.donThuoc || [],
      });

      // 4. Hiển thị thông báo và reset modal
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

  return (
    <Modal
      open={isModalOpen}
      onCancel={() => setIsModalOpen(false)}
      footer={null}
      width={1100}
      bodyStyle={{ maxHeight: "75vh", overflowY: "auto" }}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={16}>
          <Col
            span={24}
            style={{ textAlign: "center", fontSize: 18, fontWeight: "bold" }}
          >
            CẬP NHẬT KẾT QUẢ KHÁM BỆNH
          </Col>

          <Col span={12}>
            <Form.Item label="Họ và tên bệnh nhân" name="hoTen">
              <Input disabled />
            </Form.Item>
          </Col>

          <Col span={6}>
            <Form.Item label="Khung giờ khám" name="khungGio">
              <Input disabled />
            </Form.Item>
          </Col>

          <Col span={6}>
            <Form.Item label="Ngày khám" name="ngayKham">
              <Input disabled />
            </Form.Item>
          </Col>
          {/* <Col span={6}>
            <Form.Item label="Ngày khám" name="ngayKham">
              <Input type="date" disabled />
            </Form.Item>
          </Col> */}

          <Col span={12}>
            <Form.Item label="Lý do khám" name="lyDoKham">
              <Input.TextArea
                rows={3}
                disabled
                defaultValue={editingRecord?.reasonForVisit}
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Tiền sử bệnh"
              name="tienSu"
              rules={[{ required: true }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Chẩn đoán"
              name="chuanDoan"
              rules={[{ required: true }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              label="Kết luận"
              name="ketLuan"
              rules={[{ required: true }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>
          </Col>

          <Col span={24}>
            <h3 style={{ marginTop: 16, marginBottom: 8 }}>Đơn thuốc</h3>
            <Form.List name="donThuoc">
              {(fields, { add, remove }) => (
                <>
                  <Button
                    onClick={() => add()}
                    icon={<FaPlus />}
                    block
                    style={{ marginBottom: 10 }}
                  >
                    Thêm thuốc
                  </Button>
                  {fields.map(({ key, name, ...restField }) => (
                    <Card key={key} size="small" style={{ marginBottom: 10 }}>
                      <Row gutter={16}>
                        <Col span={5}>
                          <Form.Item
                            {...restField}
                            name={[name, "tenThuoc"]}
                            label="Tên thuốc"
                            rules={[{ required: true }]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, "lieuLuong"]}
                            label="Liều lượng"
                            rules={[{ required: true }]}
                          >
                            <Input />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, "soLanDungTrongNgay"]}
                            label="Lần/ngày"
                            rules={[{ required: true }]}
                          >
                            <InputNumber min={1} />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, "soNgayDung"]}
                            label="Số ngày"
                            rules={[{ required: true }]}
                          >
                            <InputNumber min={1} />
                          </Form.Item>
                        </Col>
                        <Col span={6}>
                          <Form.Item
                            {...restField}
                            name={[name, "ghiChu"]}
                            label="Ghi chú"
                          >
                            <Input />
                          </Form.Item>
                        </Col>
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

          <Col span={24} style={{ textAlign: "center", marginTop: 20 }}>
            <Button
              loading={isloading}
              type="primary"
              size="large"
              icon={<FaSave />}
              onClick={() => form.submit()}
            >
              Cập nhật kết quả khám
            </Button>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default ModalMedicalExamination;
