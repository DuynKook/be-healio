import { Collapse, Tag, Alert } from "antd";
import "./Guide.scss";

const { Panel } = Collapse;

const RefundPolicyPage = () => {
  return (
    <div className="refund-policy-page">
      <h2>CHÍNH SÁCH HOÀN PHÍ</h2>

      {/* Điều kiện hoàn tiền */}
      <Alert
        className="refund-condition-alert"
        type="warning"
        message={
          <div>
            <strong>ĐIỀU KIỆN ĐỂ ĐƯỢC HOÀN TIỀN:</strong>
            <br />
            Bạn chỉ được hoàn tiền khi thực hiện thành công yêu cầu{" "}
            <strong>Hủy Phiếu Khám Bệnh</strong> trên hệ thống theo quy định.
          </div>
        }
        showIcon
      />

      <Collapse accordion>
        <Panel header="1. Thời gian hủy và mức hoàn tiền" key="1">
          <p>
            <strong>Hủy trước 12 giờ:</strong>
          </p>
          <ul>
            <li>
              Thanh toán toàn bộ: Hoàn <Tag color="green">100%</Tag>
            </li>
            <li>
              Đặt cọc 30%: Hoàn <Tag color="blue">30%</Tag> (hoàn toàn bộ cọc)
            </li>
          </ul>
          <p className="mt-2">
            <strong>Hủy sau 12 giờ:</strong>
          </p>
          <ul>
            <li>
              Thanh toán toàn bộ: Hoàn <Tag color="orange">70%</Tag>
            </li>
            <li>
              Đặt cọc 30%: <Tag color="red">Không hoàn tiền</Tag>
            </li>
          </ul>
        </Panel>

        <Panel header="2. Trường hợp hủy do cơ sở y tế" key="2">
          <p>
            Hoàn <Tag color="green">100%</Tag> hoặc hỗ trợ đặt lại lịch miễn
            phí.
          </p>
        </Panel>

        <Panel header="3. Quy trình hoàn tiền" key="3">
          <p>
            Hoàn về phương thức thanh toán ban đầu trong vòng 3-7 ngày làm việc.
          </p>
          <p>Liên hệ hotline 19002115 để cập nhật tình trạng hoàn phí.</p>
        </Panel>

        <Panel header="4. Lưu ý" key="4">
          <ul>
            <li>Áp dụng cho cả khám trực tiếp và trực tuyến.</li>
            <li>Các phí dịch vụ thanh toán (nếu có) sẽ được khấu trừ.</li>
          </ul>
        </Panel>
      </Collapse>

      <Alert
        className="refund-alert"
        type="info"
        message="Lưu ý: Chính sách này nhằm bảo vệ quyền lợi của cả bệnh nhân và cơ sở y tế."
      />
    </div>
  );
};

export default RefundPolicyPage;
