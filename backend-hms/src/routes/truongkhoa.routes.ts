import express, { Express } from "express";
import authjwt from "middleware/auth.jwt";
import { ACCOUNT_ROLE } from "config/constants";
import {
  capNhatCoSoVatChat,
  capNhatTrangThietBi,
  copyLichThangSau,
  getBenhNhanByChuyenKhoa,
  getDanhSachCaLamViec,
  getDanhSachThietBi,
  getLichLamViecTheoTuan,
  getListBacSiByKhoa,
  huyCoSoVatChat,
  huyThietBi,
  layDanhSachCoSoVatChat,
  phanCongLichLamViecNhanVienTheoThang,
  taoCoSoVatChat,
  themTrangThietBi,
} from "controllers/truongkhoa/truongkhoa.controller";
import { getDepartment, getPosition } from "controllers/quanlynhansu/quanlynhansu.controller";

const router = express.Router();

const truongKhoaRoutes = (app: Express) => {
  router.use(authjwt([ACCOUNT_ROLE.TRUONGKHOA]));

  router.get("/get-list-bac-si-by-khoa/:khoaId", getListBacSiByKhoa);
  router.get(
    "/get-benh-nhan-by-chuyen-khoa/:departmentId",
    getBenhNhanByChuyenKhoa
  );
  router.post("/them-trang-thiet-bi", themTrangThietBi);
  router.get("/get-trang-thiet-bi", getDanhSachThietBi);
  router.post("/them-co-so-vat-chat", taoCoSoVatChat);
  router.get("/get-co-so-vat-chat", layDanhSachCoSoVatChat);
  router.put("/cap-nhat-co-so-vat-chat/:id", capNhatCoSoVatChat);
  router.put("/cap-nhat-trang-thiet-bi/:id", capNhatTrangThietBi);
  router.delete("/huy-co-so-vat-chat/:id", huyCoSoVatChat);
  router.delete("/huy-trang-thiet-bi/:id", huyThietBi);
  router.get("/get-all-departments", getDepartment);
  router.get("/get-all-positions", getPosition);
  router.get("/get-ca-lam-viec", getDanhSachCaLamViec);
  router.post("/phan-cong-lich-lam-viec", phanCongLichLamViecNhanVienTheoThang);
  router.get("/lichlamviec-tuan", getLichLamViecTheoTuan);
  router.post("/copy-lich-thang", copyLichThangSau);

  app.use("/api/truongkhoa", router);
};

export default truongKhoaRoutes;
