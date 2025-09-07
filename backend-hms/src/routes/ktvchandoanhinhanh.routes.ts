// src/routes/kythuatvien.routes.ts
import { 
  getAllPhieuChanDoan,
  updateTrangThaiPhieuChanDoan,
  updateKetQuaChanDoan,
} from 'controllers/ktvchandoanhinhanh/ktvchandoanhinhanh.controller';
import { getAllLichHen} from 'controllers/quanlynhansu/quanlynhansu.controller';
import { getAllUser } from 'controllers/admin/admin.controller';
import express, { Express } from 'express';
import authjwt from 'middleware/auth.jwt';
import { ACCOUNT_ROLE } from 'config/constants'; 

const router = express.Router();

const ktvchandoanhinhanhRoutes = (app: Express) => {
  // middleware bắt buộc role kỹ thuật viên chẩn đoán hình ảnh
  router.use(authjwt([ACCOUNT_ROLE.KYTHUATVIENCHANDOANHINHANH]));

  // Các route chỉ gọi được khi token hợp lệ & role đúng
  router.get('/get-all-phieu-chan-doan', getAllPhieuChanDoan);
  router.put('/cap-nhat-trang-thai-phieu-chan-doan/:id/trang-thai', updateTrangThaiPhieuChanDoan);
  router.put('/cap-nhat-ket-qua-chan-doan/:id/ket-qua', updateKetQuaChanDoan);

//   router.get("/lay-tat-ca-co-so-vat-chat", fetchCoSoVatChat);
//   router.get("/lay-tat-ca-trang-thiet-bi", fetchTrangThietBi);

  // router.get("/get-all-user", getAllUser);
  // router.get("/get-all-lich-hen", getAllLichHen);
  // Mount vào app
  app.use('/api/ktvchandoanhinhanh', router);
};

export default ktvchandoanhinhanhRoutes;
