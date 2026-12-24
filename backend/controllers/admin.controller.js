import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../model/admin.model.js";


// ========================
// CREATE ADMIN / EMPLOYEE
// ========================
export const createAdmin = async (req, res) => {
  try {
    const { name, email, password, role, status } = req.body;

    if (!name || !email || !password || !role || !status) {
      return res.status(400).json({
        message: "Required fields missing",
        success: false,
      });
    }

    const exist = await Admin.findOne({ email });
    if (exist) {
      return res.status(409).json({
        message: "User already exists",
        success: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role,
      status,
      plainPassword:password
    });

    return res.status(201).json({
      message: "User created successfully",
      success: true,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};


// ========================
// LOGIN
// ========================
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email or password missing",
        success: false,
      });
    }

    const user = await Admin.findOne({ email }).select("+password");

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
        success: false,
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({
        message: "Invalid credentials",
        success: false,
      });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.SECRET_KEY,
      { expiresIn: "1d" }
    );

    user.password = undefined;

    return res
    .cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict", // 👈 change this
      maxAge: 24 * 60 * 60 * 1000,
    })
    .json({
      message: `Welcome Back ${user.name}`,
      success: true,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};


// ========================
// LOGOUT
// ========================
export const logoutAdmin = async (req, res) => {
  try {
    return res
      .cookie("token", "", {
        httpOnly: true,
        expires: new Date(0),
      })
      .status(200)
      .json({
        message: "Logged out successfully",
        success: true,
      });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};


// ========================
// GET ALL USERS
// ========================
export const getAllAdmins = async (req, res) => {
  try {
    const users = await Admin.find().select("+plainPassword -password").sort({createdAt:-1});
   
    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};


// ========================
// UPDATE USER
// ========================
export const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Admin.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    ).select("-password");

    if (!updated) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Updated successfully",
      success: true,
      data: updated,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};

// get Single Admin
export const getSingleAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await Admin.findById(id).select("-password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      success: false,
    });
  }
};

// get Deleted Admin
export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Admin ID is required",
      });
    }

    const deletedAdmin = await Admin.findByIdAndDelete(id);

    if (!deletedAdmin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin deleted successfully",
      data: deletedAdmin,
    });

  } catch (error) {
    console.error("Delete Admin Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};