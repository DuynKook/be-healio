import { useEffect, useState } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./AboutPage.scss";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { fetchAllDoctor } from "services/user.api";
import { fetchAllDepartments } from "services/medicalSpecialty.api";

const AboutPage = () => {
  const [dataBacSi, setDataBacSi] = useState([]);
  const [dataChuyenKhoa, setDataChuyenKhoa] = useState([]);
  const [loadingCard, setLoadingCard] = useState(true);

  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoadingCard(true);
      try {
        const [resDepartments, resDoctors] = await Promise.all([
          fetchAllDepartments(),
          fetchAllDoctor(),
        ]);

        if (resDepartments.data) setDataChuyenKhoa(resDepartments.data);
        if (resDoctors.data) setDataBacSi(resDoctors.data);
      } catch (error) {
        console.error("Lỗi khi load dữ liệu:", error);
      } finally {
        setLoadingCard(false);
      }
    };

    fetchAllData();
  }, []);

  // Nút Previous
  const PrevArrow = ({ onClick }) => (
    <div className="slick-arrow slick-prev" onClick={onClick}>
      <FaChevronLeft />
    </div>
  );

  // Nút Next
  const NextArrow = ({ onClick }) => (
    <div className="slick-arrow slick-next" onClick={onClick}>
      <FaChevronRight />
    </div>
  );

  const sliderSettings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: Math.min(4, dataBacSi.length),
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: 3 } },
      { breakpoint: 992, settings: { slidesToShow: 2 } },
      { breakpoint: 576, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <div className="about-page">
      {/* Banner */}
      <div
        className="banner"
        style={{ backgroundImage: "url('/assets/images/slide-3.jpg')" }}
      >
        <div className="banner-overlay">
          <h1 data-aos="fade-up">Tận tâm vì sức khỏe cộng đồng</h1>
          <p data-aos="fade-up" data-aos-delay="200">
            Thân thiện • Sẵn sàng • Tin cậy • Tận tâm • An toàn
          </p>
          {/* <button className="cta-button">Đặt lịch khám ngay</button> */}
        </div>
      </div>

      {/* Vision - Mission - Core Values */}
      <section className="intro-section">
        <div className="card" data-aos="fade-up">
          <h2>Tầm nhìn</h2>
          <p>
            Đi đầu trong lĩnh vực chăm sóc sức khỏe y tế tích hợp theo tiêu
            chuẩn quốc tế.
          </p>
        </div>
        <div className="card" data-aos="fade-up" data-aos-delay="100">
          <h2>Sứ mệnh</h2>
          <p>
            Dịch vụ chăm sóc sức khỏe ưu việt sẽ mang lại cuộc sống tốt đẹp cho
            người bệnh.
          </p>
        </div>
        <div className="card green" data-aos="fade-up" data-aos-delay="200">
          <h2>Giá trị cốt lõi</h2>
          <p>
            Con người là trên hết: Phục vụ bệnh nhân với y đức, tôn trọng và quý
            mến đồng nghiệp. <br />
            Chất lượng: Tạo ra tiêu chuẩn toàn cầu về chất lượng y tế, dịch vụ
            và hoạt động. <br />
            Kết quả: Vượt ngoài mong đợi của bệnh nhân và ngay cả tiêu chuẩn
            chúng tôi tự đặt ra.
          </p>
        </div>
      </section>

      {/* Thành tựu - Số liệu nổi bật */}
      <section className="achievements-section" data-aos="fade-up">
        <div className="stats-container">
          <div className="stat-item">
            <h3>10+</h3>
            <p>Năm kinh nghiệm</p>
          </div>
          <div className="stat-item">
            <h3>20K+</h3>
            <p>Bệnh nhân hài lòng</p>
          </div>
          <div className="stat-item">
            <h3>10+</h3>
            <p>Chuyên khoa</p>
          </div>
          <div className="stat-item">
            <h3>30+</h3>
            <p>Bác sĩ chuyên môn cao</p>
          </div>
        </div>
      </section>

      {/* Lịch sử hình thành */}
      <section className="history-section" data-aos="fade-up">
        <h2>Lịch sử hình thành & phát triển</h2>
        <p>
          Phòng khám đa khoa ABC được thành lập từ năm 2010 với sứ mệnh mang đến
          dịch vụ chăm sóc sức khỏe toàn diện. Trải qua hơn 10 năm phát triển,
          chúng tôi đã mở rộng nhiều chuyên khoa và trở thành địa chỉ tin cậy
          của hàng chục nghìn bệnh nhân mỗi năm.
        </p>
      </section>

      {/* Hình ảnh phòng khám */}
      <section className="clinic-gallery-section" data-aos="fade-up">
        <div className="clinic-gallery">
          <img src="/assets/images/gallery1.png" alt="Phòng khám 1" />
          <img src="/assets/images/gallery2.jpg" alt="Phòng khám 2" />
          <img src="/assets/images/gallery3.jpg" alt="Phòng khám 3" />
        </div>
      </section>

      {/* Dịch vụ nổi bật */}
      <section className="services-section" data-aos="fade-up">
        <h2>Dịch vụ nổi bật</h2>
        <ul>
          <li>Khám tổng quát và chuyên khoa</li>
          <li>Xét nghiệm – Chẩn đoán hình ảnh</li>
          <li>Tư vấn dinh dưỡng – Sức khỏe</li>
          <li>Đặt lịch khám trực tuyến tiện lợi</li>
        </ul>
        <button className="cta-button">Đặt lịch khám ngay</button>
      </section>

      {/* Cơ sở vật chất */}
      <section className="facilities-section" data-aos="fade-up">
        <h2>Cơ sở vật chất</h2>
        <div className="facilities-images">
          <img src="/assets/images/phong-kham.jpg" alt="Phòng khám" />
          <img src="/assets/images/trang-thiet-bi.jpg" alt="Trang thiết bị" />
          <img src="/assets/images/xet-nghiem.jpg" alt="Khu xét nghiệm" />
        </div>
      </section>

      {/* Đội ngũ bác sĩ */}
      <section className="doctors-section">
        <h2 data-aos="fade-down">Đội ngũ bác sĩ</h2>
        <Slider {...sliderSettings}>
          {dataBacSi.map((doc) => (
            <div key={doc._id} className="doctor-item" data-aos="zoom-in">
              <div className="doctor-card">
                <img
                  src={`${
                    import.meta.env.VITE_BACKEND_URL
                  }/public/images/upload/${doc.avatar}`}
                  alt={doc.fullName}
                />
                <h3>{doc.fullName}</h3>
                <p>{doc.departmentId?.[0]?.name}</p>
              </div>
            </div>
          ))}
        </Slider>
      </section>

      {/* Video giới thiệu */}
      <section className="video-section" data-aos="fade-up">
        <h2>Video giới thiệu</h2>
        <div className="video-wrapper">
          <iframe
            src="https://www.youtube.com/embed/VIDEO_ID"
            title="Video giới thiệu"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      </section>

      {/* Chứng nhận & Đối tác */}
      <section className="partners-section" data-aos="fade-up">
        <h2>Chứng nhận & Đối tác</h2>
        <div className="partners-logos">
          <img src="/assets/images/partner1.png" alt="Đối tác 1" />
          <img src="/assets/images/partner2.png" alt="Đối tác 2" />
          <img src="/assets/images/partner3.png" alt="Đối tác 3" />
        </div>
      </section>

      {/* Liên hệ & Bản đồ */}
      <section className="contact-section" data-aos="fade-up">
        <h2>Liên hệ & Bản đồ</h2>
        <div className="contact-content">
          <div className="contact-info">
            <p>
              <strong>Hotline:</strong> 1900 1234
            </p>
            <p>
              <strong>Giờ làm việc:</strong> 7h30 - 20h00 (Thứ 2 - CN)
            </p>
            <button className="cta-button">Đặt lịch khám ngay</button>
          </div>
          <div className="map-wrapper">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.123456789!2d106.700000!3d10.776889!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3175292929292929%3A0x123456789abcde!2zUGjDsm5nIGto4bqpbSBtw6F5!5e0!3m2!1svi!2s!4v1700000000000"
              width="100%"
              height="250"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
