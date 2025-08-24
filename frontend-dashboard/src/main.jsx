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

import App from "./App";
import Login from "pages/Login/Login";
import ErrorPage from "pages/Error/ErrorPages";
import DoctorDashboard from "pages/Doctor/DoctorDashboard";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import PrivateRoute from "pages/Private/PrivateRoutes";
import KtvXetNghiemDashboard from "./pages/KyThuatVienXetNghiem/KtvXetNghiem";
import "./index.css";
import TruongKhoaDashboard from "./pages/TruongKhoa/TruongKhoaDashBoard";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Navigate to="/login" replace />,
      },
      {
        path: "doctor/*",
        element: (
          <PrivateRoute allowedRoles={["BacSi"]}>
            <DoctorDashboard />
          </PrivateRoute>
        ),
      },
      {
        path: "admin/*",
        element: (
          <PrivateRoute allowedRoles={["Admin"]}>
            <AdminDashboard />
          </PrivateRoute>
        ),
      },
      {
        path: "truongkhoa/*",
        element: (
          <PrivateRoute allowedRoles={["TruongKhoa"]}>
            <TruongKhoaDashboard />
          </PrivateRoute>
        ),
      },
      {
        path: "ktvxetnghiem/*",
        element: (
          <PrivateRoute allowedRoles={["KyThuatVienXetNghiem"]}>
            <KtvXetNghiemDashboard />
          </PrivateRoute>
        ),
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "*",
    element: <ErrorPage />,
  },
]);

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <RouterProvider router={router} />
    </PersistGate>
  </Provider>
);
