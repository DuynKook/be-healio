// seedData.ts
import mongoose from "mongoose";
import LabTestCategory from "./models/LabTestCategory";
import ImagingDiagnosticCategory from "./models/ImagingDiagnosticCategory";

// ====== 1. DATA DANH MỤC XÉT NGHIỆM ======
const danhMucXetNghiemData = [
  // --- HUYẾT HỌC ---
  {
    group: "Huyết học",
    name: "Công thức máu toàn bộ (CBC)",
    unit: "",
    referenceRange: "",
    price: 80000,
  },
  {
    group: "Huyết học",
    name: "Hồng cầu (RBC)",
    unit: "T/L",
    referenceRange: "4.2-6.1",
    price: 30000,
  },
  {
    group: "Huyết học",
    name: "Bạch cầu (WBC)",
    unit: "G/L",
    referenceRange: "4-10",
    price: 30000,
  },
  {
    group: "Huyết học",
    name: "Tiểu cầu (PLT)",
    unit: "G/L",
    referenceRange: "150-450",
    price: 30000,
  },
  {
    group: "Huyết học",
    name: "Hemoglobin (Hb)",
    unit: "g/dL",
    referenceRange: "12-16",
    price: 30000,
  },
  {
    group: "Huyết học",
    name: "Hematocrit (Hct)",
    unit: "%",
    referenceRange: "36-47",
    price: 30000,
  },

  // --- SINH HÓA ---
  {
    group: "Sinh hóa",
    name: "Glucose huyết tương",
    unit: "mmol/L",
    referenceRange: "3.9-5.5",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "Ure",
    unit: "mmol/L",
    referenceRange: "2.5-7.5",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "Creatinine",
    unit: "µmol/L",
    referenceRange: "62-106",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "AST (GOT)",
    unit: "U/L",
    referenceRange: "0-37",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "ALT (GPT)",
    unit: "U/L",
    referenceRange: "0-40",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "Bilirubin toàn phần",
    unit: "µmol/L",
    referenceRange: "3-17",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "Cholesterol toàn phần",
    unit: "mmol/L",
    referenceRange: "<5.2",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "Triglyceride",
    unit: "mmol/L",
    referenceRange: "<1.7",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "HDL-Cholesterol",
    unit: "mmol/L",
    referenceRange: ">1.0",
    price: 40000,
  },
  {
    group: "Sinh hóa",
    name: "LDL-Cholesterol",
    unit: "mmol/L",
    referenceRange: "<3.4",
    price: 40000,
  },

  // --- MIỄN DỊCH ---
  {
    group: "Miễn dịch",
    name: "HbsAg",
    unit: "",
    referenceRange: "Âm tính",
    price: 100000,
  },
  {
    group: "Miễn dịch",
    name: "Anti-HBs",
    unit: "IU/L",
    referenceRange: "<10",
    price: 100000,
  },
  {
    group: "Miễn dịch",
    name: "HIV Test",
    unit: "",
    referenceRange: "Âm tính",
    price: 120000,
  },
  {
    group: "Miễn dịch",
    name: "CRP",
    unit: "mg/L",
    referenceRange: "<10",
    price: 80000,
  },
  {
    group: "Miễn dịch",
    name: "RF (Yếu tố thấp khớp)",
    unit: "IU/mL",
    referenceRange: "<20",
    price: 100000,
  },
  {
    group: "Miễn dịch",
    name: "ANA",
    unit: "",
    referenceRange: "Âm tính",
    price: 150000,
  },

  // --- NƯỚC TIỂU ---
  {
    group: "Nước tiểu",
    name: "Protein niệu",
    unit: "mg/dL",
    referenceRange: "Âm tính",
    price: 50000,
  },
  {
    group: "Nước tiểu",
    name: "Glucose niệu",
    unit: "mg/dL",
    referenceRange: "Âm tính",
    price: 50000,
  },
  {
    group: "Nước tiểu",
    name: "Ceton niệu",
    unit: "mg/dL",
    referenceRange: "Âm tính",
    price: 50000,
  },
  {
    group: "Nước tiểu",
    name: "Hồng cầu niệu",
    unit: "",
    referenceRange: "Âm tính",
    price: 50000,
  },
];

// ====== 2. DATA DANH MỤC CHẨN ĐOÁN HÌNH ẢNH ======
const danhMucChanDoanHinhAnhData = [
  // X-QUANG
  {
    name: "X-quang ngực thẳng",
    modality: "X-quang",
    bodyPart: "Ngực",
    price: 150000,
  },
  {
    name: "X-quang cột sống thắt lưng",
    modality: "X-quang",
    bodyPart: "Cột sống",
    price: 180000,
  },
  {
    name: "X-quang khớp gối",
    modality: "X-quang",
    bodyPart: "Khớp gối",
    price: 160000,
  },

  // SIÊU ÂM
  {
    name: "Siêu âm ổ bụng tổng quát",
    modality: "Siêu âm",
    bodyPart: "Bụng",
    price: 200000,
  },
  {
    name: "Siêu âm tim Doppler",
    modality: "Siêu âm",
    bodyPart: "Tim",
    price: 250000,
  },
  {
    name: "Siêu âm tuyến giáp",
    modality: "Siêu âm",
    bodyPart: "Cổ",
    price: 220000,
  },

  // CT SCAN
  {
    name: "CT sọ não không cản quang",
    modality: "CT",
    bodyPart: "Não",
    price: 900000,
  },
  {
    name: "CT ngực có cản quang",
    modality: "CT",
    bodyPart: "Ngực",
    price: 1100000,
  },

  // MRI
  { name: "MRI não", modality: "MRI", bodyPart: "Não", price: 1500000 },
  {
    name: "MRI cột sống cổ",
    modality: "MRI",
    bodyPart: "Cột sống cổ",
    price: 1600000,
  },

  // ECG & EEG
  {
    name: "Điện tim (ECG)",
    modality: "Điện tim",
    bodyPart: "Tim",
    price: 100000,
  },
  {
    name: "Điện não đồ (EEG)",
    modality: "Điện não",
    bodyPart: "Não",
    price: 300000,
  },

  // Nội soi
  {
    name: "Nội soi dạ dày",
    modality: "Nội soi",
    bodyPart: "Dạ dày",
    price: 500000,
  },
  {
    name: "Nội soi đại tràng",
    modality: "Nội soi",
    bodyPart: "Đại tràng",
    price: 600000,
  },
];

// ====== INSERT DATA ======
export const seedData = async () => {
  try {
    await LabTestCategory.deleteMany({});
    await ImagingDiagnosticCategory.deleteMany({});

    await LabTestCategory.insertMany(danhMucXetNghiemData);
    await ImagingDiagnosticCategory.insertMany(danhMucChanDoanHinhAnhData);

    console.log("✅ Seed dữ liệu thành công!");
    process.exit();
  } catch (error) {
    console.error("❌ Lỗi seed dữ liệu:", error);
    process.exit(1);
  }
};
