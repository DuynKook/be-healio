import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./AboutPage.scss";

const AboutPage = () => {
  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  const doctorData = [
    {
      id: 1,
      name: "Bác sĩ 1",
      specialty: "Chuyên khoa X",
      img: "/assets/images/doctor-1.jpg",
    },
    {
      id: 2,
      name: "Bác sĩ 2",
      specialty: "Chuyên khoa Y",
      img: "/assets/images/doctor-2.jpg",
    },
    {
      id: 3,
      name: "Bác sĩ 3",
      specialty: "Chuyên khoa Z",
      img: "/assets/images/doctor-3.jpg",
    },
    {
      id: 4,
      name: "Bác sĩ 4",
      specialty: "Chuyên khoa A",
      img: "/assets/images/doctor-4.jpg",
    },
  ];

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 2, slidesToScroll: 1 },
      },
      {
        breakpoint: 640,
        settings: { slidesToShow: 1, slidesToScroll: 1, centerMode: true },
      },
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
          <h1 data-aos="fade-up">Tận tâm vì người bệnh</h1>
          <p data-aos="fade-up" data-aos-delay="200">
            Tận tâm • Kiên cường • An toàn • Tin cậy
          </p>
        </div>
      </div>

      {/* Vision - Mission - Core Values */}
      <section className="intro-section">
        <div className="card" data-aos="fade-up">
          <h2>Tầm nhìn</h2>
          <p>Câu mô tả về tầm nhìn của bệnh viện...</p>
        </div>
        <div className="card" data-aos="fade-up" data-aos-delay="100">
          <h2>Sứ mệnh</h2>
          <p>Giới thiệu sứ mệnh và phương châm hoạt động...</p>
        </div>
        <div className="card green" data-aos="fade-up" data-aos-delay="200">
          <h2>Giá trị cốt lõi</h2>
          <p>Các giá trị nổi bật mà bệnh viện hướng đến...</p>
        </div>
      </section>

      {/* Doctors Section */}
      <section className="doctors-section">
        <h2 data-aos="fade-down">Đội ngũ bác sĩ</h2>

        <Slider {...sliderSettings}>
          {doctorData.map((doc) => (
            <div key={doc.id} className="doctor-item" data-aos="zoom-in">
              <div className="doctor-card">
                <img src={doc.img} alt={doc.name} />
                <h3>{doc.name}</h3>
                <p>{doc.specialty}</p>
              </div>
            </div>
          ))}
        </Slider>
      </section>
    </div>
  );
};

export default AboutPage;
