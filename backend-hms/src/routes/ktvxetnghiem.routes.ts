// src/routes/kythuatvien.routes.ts
import { 
  getAllPhieuXetNghiem, 
  capNhatTrangThai, 
  capNhatKetQuaXetNghiem,
  fetchCoSoVatChat,
  fetchTrangThietBi,
} from 'controllers/ktvxetnghiem/ktvxetnghiem.controller';
import { getAllLichHen} from 'controllers/quanlynhansu/quanlynhansu.controller';
import { getAllUser } from 'controllers/admin/admin.controller';
import express, { Express } from 'express';
import authjwt from 'middleware/auth.jwt';
import { ACCOUNT_ROLE } from 'config/constants'; 

const router = express.Router();

const ktvxetnghiemRoutes = (app: Express) => {
  // middleware bắt buộc role kỹ thuật viên xét nghiệm
  router.use(authjwt([ACCOUNT_ROLE.KYTHUATVIENXETNGHIEM]));

  // Các route chỉ gọi được khi token hợp lệ & role đúng
  router.get('/get-all-phieu-xet-nghiem', getAllPhieuXetNghiem);
  router.put('/cap-nhat-trang-thai-phieu-xet-nghiem/:id/trang-thai', capNhatTrangThai);
  router.put('/cap-nhat-ket-qua-xet-nghiem/:id/ket-qua', capNhatKetQuaXetNghiem);

  router.get("/lay-tat-ca-co-so-vat-chat", fetchCoSoVatChat);
  router.get("/lay-tat-ca-trang-thiet-bi", fetchTrangThietBi);

  router.get("/get-all-user", getAllUser);
  router.get("/get-all-lich-hen", getAllLichHen);
  // Mount vào app
  app.use('/api/ktvxetnghiem', router);
};

export default ktvxetnghiemRoutes;
