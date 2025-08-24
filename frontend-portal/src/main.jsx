import React from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@redux/store";
import { GoogleOAuthProvider } from "@react-oauth/google";

// Layout & Pages
import App from "./App";
import LoginPage from "pages/Login/Login";
import ErrorPage from "pages/ErrorPage/ErrorPages";
import PrivateRoute from "pages/PrivatePage/PrivateRoutes";

// Public Pages
import Home from "pages/Home";
import DoctorDetail from "pages/DoctorDetail/DoctorDetail";
import DoctorsList from "pages/DoctorsList/DoctorsList";
import BookingAppointment from "pages/BookingAppointment/BookingAppointment";
// import LichHen from "pages/QuanLyLichHen/LichHen";
// import HoSoCuaToi from "pages/HoSoCuaToi/HoSoCuaToi";
// import TaoHoSo from "pages/HoSoCuaToi/TaoHoSo";
import LienHe from "pages/LienHe/LienHe";
import ChuyenKhoa from "./pages/ChuyenKhoa/ChuyenKhoa";
import ChuyenKhoaVaBacSi from "pages/ChuyenKhoa/ChuyenKhoaVaBacSi";

// CSS
import "./index.css";
import TuVan from "./pages/TuVan/TuVan";
import BangGia from "./pages/BangGia/BangGia";
import Dashboard from "./pages/Dashboard/Dashboard";
import PaymentNotificationPage from "./pages/PaymentNotificationPage/PaymentNotificationPage";
import ArticlesPage from "./pages/Articles/ArticlesPage";
import ArticleDetailPage from "./pages/Articles/ArticleDetailPage";
import AuthPage from "./pages/Login/Login";
import AbouPage from "./pages/AboutPage/AboutPage";
import RefundPolicyPage from "./pages/PagesGuide/QuyDinhHoanTien";
import BookingGuidePage from "./pages/PagesGuide/HuongDanDatLich";

// Router config
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: "doctor/:id", element: <DoctorDetail /> },
      { path: "page-dat-lich-kham", element: <BookingAppointment /> },
      {
        path: "user/dashboard",
        element: (
          <PrivateRoute allowedRoles={["KhachHang"]}>
            <Navigate to="profile" replace />
          </PrivateRoute>
        ),
      },
      {
        path: "user/dashboard/*",
        element: (
          <PrivateRoute allowedRoles={["KhachHang"]}>
            <Dashboard />
          </PrivateRoute>
        ),
      },
      // {
      //   path: "user/lich-hen",
      //   element: (
      //     <PrivateRoute allowedRoles={["PATIENT"]}>
      //       {/* <LichHen /> */}
      //     </PrivateRoute>
      //   ),
      // },
      { path: "gioi-thieu", element: <AbouPage /> },
      { path: "doctor", element: <DoctorsList /> },
      { path: "chuyen-khoa-kham", element: <ChuyenKhoa /> },
      { path: "chuyen-khoa/:id", element: <ChuyenKhoaVaBacSi /> },
      { path: "lien-he", element: <LienHe /> },
      { path: "tu-van/tam-ly", element: <TuVan /> },
      { path: "tu-van/dinh-duong", element: <TuVan /> },
      { path: "bang-gia", element: <BangGia /> },
      { path: "tin-tuc", element: <ArticlesPage /> },
      { path: "tin-tuc/:slug", element: <ArticleDetailPage /> },
      { path: "huong-dan/quy-dinh-hoan-tien", element: <RefundPolicyPage /> },
      { path: "/huong-dan/huong-dan-dat-lich", element: <BookingGuidePage /> },
      {
        path: "user/thong-bao-thanh-toan",
        element: <PaymentNotificationPage />,
      },
      { path: "/login", element: <AuthPage /> },
      { path: "/register", element: <AuthPage /> },
    ],
  },
  { path: "*", element: <ErrorPage /> },
]);

// Render app
createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <RouterProvider router={router} />
      </GoogleOAuthProvider>
    </PersistGate>
  </Provider>
);
