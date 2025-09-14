import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  DatePicker,
  Select,
  Tabs,
  Divider,
  Button,
  InputNumber,
  Collapse,
  Space,
  Checkbox,
  Row,
  Col,
  Card,
  Descriptions,
  Tooltip,
  Table,
  notification,
} from "antd";
import {
  DeleteOutlined,
  DownloadOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import html2pdf from "html2pdf.js";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./Report.css";

import { FaPlus, FaTrashAlt } from "react-icons/fa";
import { fetchAllImagingDiagnosticCategories } from "../../../services/imagingDiagnosticCategory.api";
import { fetchDanhMucXetNghiem } from "../../../services/labTestCategory.api";

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;
const { TabPane } = Tabs;

const MedicalReport = () => {
  const [form] = Form.useForm();
  const [isloading, setIsLoading] = useState(false);
  const [danhMucXetNghiem, setDanhMucXetNghiem] = useState([]);
  const [danhMucChanDoanHinhAnh, setDanhMucChanDoanHinhAnh] = useState([]);
  const [ketQuaXetNghiem, setKetQuaXetNghiem] = useState([]);
  const [isSendingCLS, setIsSendingCLS] = useState(false);

  const handleSubmit = (values) => {
    console.log("Dữ liệu gửi lên:", values);
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById("pdf-content");
    if (!element) return;

    // Ẩn các phần tử không cần in
    const noPrintElements = document.querySelectorAll(".no-print");
    noPrintElements.forEach((el) => {
      el.style.display = "none";
    });
    // Mở tất cả các panel nếu chưa mở
    const allPanels = element.querySelectorAll(".ant-collapse-item");
    allPanels.forEach((panel) => {
      const header = panel.querySelector(".ant-collapse-header");
      if (header && !panel.classList.contains("ant-collapse-item-active")) {
        header.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    });

    // Chuyển lần lượt qua từng tab trong Tabs (nếu có)
    const tabList = element.querySelectorAll(".ant-tabs-tab");
    for (let i = 0; i < tabList.length; i++) {
      tabList[i].click();
      await new Promise((r) => setTimeout(r, 200)); // Cho thời gian render
    }

    // Đợi thêm để đảm bảo render xong hết
    await new Promise((r) => setTimeout(r, 500));

    const opt = {
      margin: 10,
      filename: "phieu-kham-benh.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: true,
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      },
      pagebreak: {
        mode: ["avoid-all", "css", "legacy"],
      },
    };

    html2pdf().set(opt).from(element).save();
  };

  const styles = {
    "@media print": {
      ".no-print": {
        display: "none !important",
      },
    },
  };

  const fetchDanhMucData = async () => {
    try {
      const [xetNghiemRes, chanDoanRes] = await Promise.all([
        fetchDanhMucXetNghiem(),
        fetchAllImagingDiagnosticCategories(),
      ]);
      setDanhMucXetNghiem(xetNghiemRes.data);
      setDanhMucChanDoanHinhAnh(chanDoanRes.data);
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
                  ten: found.name,
                  nhom: found.group,
                  donVi: found.unit,
                  referenceRange: found.referenceValue,
                }
              : null;
          })
          .filter(Boolean)
      );

      const chanDoanHinhAnh = (values.deXuatChanDoanHinhAnh || []).flatMap(
        (item) =>
          (item.ten || [])
            .map((id) => {
              const found = danhMucChanDoanHinhAnh.find((x) => x._id === id);
              return found ? { id: found._id } : null;
            })
            .filter(Boolean)
      );

      // const res = await guiChiDinhCanLamSang({
      //   appointmentId: editingRecord._id,
      //   xetNghiem,
      //   chanDoanHinhAnh,
      // });

      if (!res || res.success === false) {
        throw new Error(res?.message || "Lỗi không xác định từ server");
      }

      form.resetFields(["deXuatXetNghiem", "deXuatChanDoanHinhAnh"]);
      message.success("Đã gửi yêu cầu cận lâm sàng!");
    } catch (error) {
      notification.error({
        message: "Gửi yêu cầu thất bại",
        description: error.message || "Lỗi hệ thống",
      });
    } finally {
      setIsSendingCLS(false);
    }
  };

  return (
    <div>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        style={{
          maxWidth: 1000,
          margin: "0 auto",
          padding: 24,
          background: "#fff",
          borderRadius: 8,
          overflow: "visible",
        }}
        id="pdf-content"
      >
        <Row justify="center">
          <Col>
            <h4 style={{ textAlign: "center", marginBottom: 16 }}>
              PHIẾU KHÁM BỆNH
            </h4>
          </Col>
        </Row>
        <Collapse
          defaultactiveKey={["1", "2", "3", "4", "5", "6", "7", "8"]}
          ghost
        >
          {/* 1. Thông tin bệnh nhân */}
          <Panel header="1. Thông tin bệnh nhân" key="1">
            <Form.Item
              name={["patientProfileId", "fullName"]}
              label="Họ tên bệnh nhân"
            />
            <Form.Item
              name={["patientProfileId", "dateOfBirth"]}
              label="Ngày sinh"
            >
              <DatePicker />
            </Form.Item>
            <Form.Item name={["patientProfileId", "gender"]} label="Giới tính">
              <Select>
                <Option value="male">Nam</Option>
                <Option value="female">Nữ</Option>
              </Select>
            </Form.Item>
            <Form.Item name={["doctorId", "fullName"]} label="Bác sĩ khám" />
            <Form.Item name="scheduledDate" label="Ngày khám">
              <DatePicker />
            </Form.Item>
            <Form.Item name="scheduledTimeSlot" label="Khung giờ khám">
              <Input disabled />
            </Form.Item>
          </Panel>

          {/* 2. Lý do khám & tiền sử */}
          <Panel header="2. Lý do khám & Tiền sử bệnh" key="2">
            <Form.Item name="reasonForVisit" label="Lý do đến khám">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item
              name="pastMedicalHistory"
              label="Tiền sử bệnh (bản thân)"
            >
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="familyHistory" label="Tiền sử bệnh (gia đình)">
              <TextArea rows={2} />
            </Form.Item>
          </Panel>

          {/* 3. Khám lâm sàng */}
          <Panel header="3. Khám lâm sàng" key="3">
            <h4>Dấu hiệu sinh tồn:</h4>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Form.Item
                name={["vitalSigns", "heartRate"]}
                label="Mạch (lần/phút)"
              >
                <InputNumber />
              </Form.Item>
              <Form.Item
                name={["vitalSigns", "temperature"]}
                label="Nhiệt độ (°C)"
              >
                <InputNumber step={0.1} />
              </Form.Item>
              <Form.Item
                name={["vitalSigns", "bloodPressure"]}
                label="Huyết áp (mmHg)"
              />
              <Form.Item
                name={["vitalSigns", "respiratoryRate"]}
                label="Nhịp thở (lần/phút)"
              />
              <Form.Item
                name={["vitalSigns", "drugAllergy"]}
                label="Dị ứng thuốc"
              />
              <Form.Item name="otherVitalSigns" label="Khác (nếu có)">
                <TextArea rows={2} />
              </Form.Item>
            </Space>

            <Divider />
            <h4>Khám các cơ quan:</h4>
            <Form.Item name="cardioExam" label="Tim mạch">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="respiratoryExam" label="Hô hấp">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="abdominalExam" label="Tiêu hóa">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="neuroExam" label="Thần kinh">
              <TextArea rows={2} />
            </Form.Item>
            <Form.Item name="otherSystems" label="Khác">
              <TextArea rows={2} />
            </Form.Item>
          </Panel>

          {/* 4. Đề nghị xét nghiệm & chẩn đoán hình ảnh học */}
          <Panel header="4. Đề nghị cận lâm sàng" key="4">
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
                            name={[name, "nhom"]}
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
                                      idx === name ? { nhom: item.group } : item
                                    ),
                                })
                              }
                            >
                              {[
                                ...new Set(
                                  danhMucXetNghiem.map((x) => x.group)
                                ),
                              ].map((nhom) => (
                                <Select.Option key={nhom} value={nhom}>
                                  {nhom}
                                </Select.Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>

                        {/* Chọn tên xét nghiệm */}
                        <Col span={10}>
                          <Form.Item
                            {...restField}
                            name={[name, "ten"]}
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
                                    item.nhom ===
                                    form.getFieldValue([
                                      "deXuatXetNghiem",
                                      name,
                                      "nhom",
                                    ])
                                )
                                .map((item) => (
                                  <Select.Option
                                    key={item._id}
                                    value={item._id}
                                  >
                                    {item.ten}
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
            <Form.Item name="xetNghiem_khac" style={{ marginTop: 12 }}>
              <Input placeholder="Khác (nếu có)" />
            </Form.Item>

            <Form.Item label="Chẩn đoán hình ảnh">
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
                              name={[name, "ten"]}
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
                                    {item.ten}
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
            </Form.Item>
            <Divider orientation="left">Đề xuất đã chỉ định</Divider>

            {/* Bảng xét nghiệm cũ */}
            <Table
              columns={[
                {
                  title: "Nhóm",
                  dataIndex: ["danhMucXetNghiemId", "nhom"],
                  key: "nhom",
                },
                {
                  title: "Tên xét nghiệm",
                  dataIndex: ["danhMucXetNghiemId", "ten"],
                  key: "ten",
                },
                {
                  title: "Trạng thái",
                  dataIndex: "trangThai",
                  key: "trangThai",
                },
              ]}
              // dataSource={
              //   editingRecord?.phieuXetNghiemIds?.flatMap((phieu) =>
              //     phieu.danhSachXetNghiem.map((item) => ({
              //       ...item,
              //       key: item._id,
              //     }))
              //   ) || []
              // }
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
                  dataIndex: ["danhMucChanDoanHinhAnhId", "ten"],
                  key: "ten",
                },
                {
                  title: "Trạng thái",
                  dataIndex: "trangThai",
                  key: "trangThai",
                },
              ]}
              // dataSource={
              //   editingRecord?.phieuChanDoanHinhAnhIds?.flatMap((phieu) =>
              //     phieu.danhSachChiDinh.map((item) => ({
              //       ...item,
              //       key: item._id,
              //     }))
              //   ) || []
              // }
              pagination={false}
              size="small"
              bordered
            />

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
          </Panel>

          {/* 5. Kết quả cận lâm sàng */}
          <Panel header="5. Kết quả cận lâm sàng" key="5">
            <Tabs type="card">
              {/* TAB: Kết quả Xét nghiệm */}
              <TabPane tab="Kết quả Xét nghiệm" key="xn">
                {/* {ketQuaXetNghiem.map((phieu, index) => (
                  <Card
                    key={index}
                    title={`Phiếu XN: ${phieu.maPhieu}`}
                    style={{ marginBottom: 16 }}
                    bordered
                  >
                    <Descriptions column={1} size="small">
                      <Descriptions.Item label="Ngày thực hiện">
                        {phieu.ngayThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Bác sĩ thực hiện">
                        {phieu.bacSiThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Chỉ số xét nghiệm">
                        <ul style={{ paddingLeft: 20 }}>
                          {phieu.chiSo.map((cs, i) => (
                            <li key={i}>
                              <strong>{cs.ten}:</strong> {cs.giaTri}{" "}
                              <span style={{ color: "#888" }}>
                                (BT: {cs.binhThuong})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </Descriptions.Item>
                      <Descriptions.Item label="Kết luận">
                        <i>{phieu.ketLuan}</i>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))} */}
              </TabPane>

              {/* TAB: Kết quả Cận lâm sàng */}
              <TabPane tab="Kết quả Cận lâm sàng" key="6">
                {/* {ketQuaCanLamSang.map((phieu, index) => (
                  <Card
                    key={index}
                    title={`Phiếu CLS: ${phieu.maPhieu}`}
                    style={{ marginBottom: 16 }}
                    bordered
                  >
                    <Descriptions column={1} size="small">
                      <Descriptions.Item label="Ngày thực hiện">
                        {phieu.ngayThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Kỹ thuật">
                        {phieu.kyThuat}
                      </Descriptions.Item>
                      <Descriptions.Item label="Bác sĩ thực hiện">
                        {phieu.bacSiThucHien}
                      </Descriptions.Item>
                      <Descriptions.Item label="Kết luận">
                        <i>{phieu.ketLuan}</i>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))} */}
              </TabPane>
            </Tabs>
          </Panel>

          {/* 6. Chẩn đoán */}
          <Panel header="6. Chẩn đoán" key="7">
            <Form.Item name="preliminaryDiagnosis" label="Chẩn đoán sơ bộ">
              <TextArea />
            </Form.Item>
            <Form.Item name="finalDiagnosis" label="Chẩn đoán xác định">
              <TextArea />
            </Form.Item>
            <Form.Item
              name="differentialDiagnosis"
              label="Chẩn đoán phân biệt (nếu có)"
            >
              <TextArea />
            </Form.Item>
          </Panel>

          {/* 7. Đơn thuốc */}
          <Panel header="7. Đơn thuốc" key="8">
            <Form.List name="prescriptions">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <div key={key} style={{ marginBottom: 16 }}>
                      <Row gutter={16} align="middle">
                        <Col span={6}>
                          <Form.Item
                            {...restField}
                            name={[name, "name"]}
                            label="Tên thuốc"
                            rules={[
                              { required: true, message: "Nhập tên thuốc" },
                            ]}
                          >
                            <Input placeholder="Paracetamol" />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <Form.Item
                            {...restField}
                            name={[name, "dosage"]}
                            label="Liều lượng"
                          >
                            <Input placeholder="500mg" />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <Form.Item
                            {...restField}
                            name={[name, "frequency"]}
                            label="Lần/ngày"
                          >
                            <InputNumber
                              min={1}
                              max={10}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <Form.Item
                            {...restField}
                            name={[name, "days"]}
                            label="Số ngày"
                          >
                            <InputNumber min={1} style={{ width: "100%" }} />
                          </Form.Item>
                        </Col>

                        <Col span={6}>
                          <Form.Item
                            {...restField}
                            name={[name, "note"]}
                            label="Ghi chú"
                          >
                            <Input placeholder="Uống sau ăn" />
                          </Form.Item>
                        </Col>

                        <Col span={3}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              height: "100%",
                            }}
                          >
                            <Tooltip title="Xóa thuốc">
                              <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => remove(name)}
                              >
                                Xóa thuốc
                              </Button>
                            </Tooltip>
                          </div>
                        </Col>
                      </Row>
                      <Divider />
                    </div>
                  ))}
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    icon={<PlusOutlined />}
                    block
                  >
                    Thêm thuốc
                  </Button>
                </>
              )}
            </Form.List>
          </Panel>

          {/* 8. Ghi chú cuối */}
          <Panel header="8. Ghi chú & hướng dẫn" key="8">
            <Form.Item
              name="notes"
              label="Ghi chú thêm / Tư vấn / Hướng dẫn chăm sóc"
            >
              <TextArea rows={3} />
            </Form.Item>
          </Panel>
        </Collapse>

        <Divider />
        <div className="no-print">
          <Form.Item style={{ textAlign: "center" }}>
            <Space>
              <Button type="primary" htmlType="submit" className="no-print">
                Lưu thông tin khám bệnh
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleDownloadPDF}
                className="no-print"
              >
                Tải PDF
              </Button>
            </Space>
          </Form.Item>
        </div>
      </Form>
    </div>
  );
};

export default MedicalReport;
