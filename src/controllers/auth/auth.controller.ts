import { Request, Response } from "express";
import {
  checkEmailExist,
  registerUser,
  loginUser,
  logoutUser,
  loginWithGoogle,
} from "services/auth/auth.service";

// Kiểm tra email
const checkEmailController = async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    const user = await checkEmailExist(email);
    if (user) {
      return res
        .status(200)
        .json({ exists: true, message: "Email already exists" });
    } else {
      return res
        .status(200)
        .json({ exists: false, message: "Email is available" });
    }
  } catch (error) {
    console.error("Error checking email:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Đăng ký
const registerController = async (req: Request, res: Response) => {
  try {
    const { fullname, username, password, email, phone, address, dateOfBirth } =
      req.body;

    await registerUser(
      fullname,
      username,
      password,
      email,
      phone,
      address,
      dateOfBirth
    );
    res.status(201).json({ message: "Tạo user thành công" });
  } catch (error: any) {
    console.error("Error creating user:", error);
    res.status(400).json({ message: error.message });
  }
};

// Đăng nhập
const loginController = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    const data = await loginUser(username, password);
    res.status(200).json({ data });
  } catch (error: any) {
    res.status(401).json({
      data: null,
      message: error.message || "Login failed",
    });
  }
};

// Đăng xuất
const logoutController = async (req: Request, res: Response) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ message: "Access token missing" });
    return;
  }

  try {
    const result = await logoutUser(token);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(401).json({ message: error.message || "Logout failed" });
  }
};

// Google login
const loginGoogleController = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res
        .status(400)
        .json({ success: false, message: "Google token is required" });
    }

    const { user, accessToken } = await loginWithGoogle(token);

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      data: { user, accessToken },
    });
  } catch (error: any) {
    return res
      .status(500)
      .json({ success: false, message: error.message || "Server error" });
  }
};

export {
  checkEmailController,
  registerController,
  loginController,
  logoutController,
  loginGoogleController,
};
