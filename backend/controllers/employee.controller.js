import Admin from "../model/admin.model.js";
import Employee from "../model/employee.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const createEmployee = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const { name, email, phone, password, permissions } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }
    const existingEmp = await Employee.findOne({
      email: email,
      createdBy: userId,
    });
    if (existingEmp) {
      return res.status(409).json({
        success: false,
        message: "Employee already exists",
      });
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const employee = await Employee.create({
      name,
      email,
      phone,
      password: hashPassword,
      permissions,
      
      createdBy: userId, // 🔥 relation
    });
    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllMyEmployee = async (req, res) => {
  try {
    const adminId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const employees = await Employee.find({createdBy:adminId}).select("-password").sort({ createdAt: -1 }) // ✅ correct
    res.status(200).json({
      success: true,
      count: employees.length,
      data:employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const adminId =  req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const employeeId = req.params.id;

    console.log("auth is", adminId);

    const { name, email, phone, password, permissions } = req.body;

    const employee = await Employee.findOne({
      _id: employeeId,
      createdBy: adminId,
    }).select("+password"); // ✅ FIX

    console.log("employee", employee);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // email check
    if (email && email !== employee.email) {
      const emailExist = await Employee.findOne({
        email,
        createdBy: adminId,
        _id: { $ne: employeeId },
      });

      if (emailExist) {
        return res.status(409).json({
          success: false,
          message: "Email already in use",
        });
      }
    }

    // ✅ safe updates
    if (name) employee.name = name;
    if (email) employee.email = email;
    if (phone) employee.phone = phone;
    if (permissions) employee.permissions = permissions;

    // 🔐 password only if provided
    if (password && password.trim() !== "") {
      employee.password = await bcrypt.hash(password, 10);
    }

    await employee.save();

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSingleEmployee = async (req, res) => {
  try {
    const adminId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;   
    const employeeId = req.params.id;  

    const employee = await Employee.findOne({
      _id: employeeId,
      createdBy: adminId,
    }).select("-password");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      data:employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const adminId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy; 
    const employeeId = req.params.id;  

    const employee = await Employee.findOneAndDelete({
      _id: employeeId,
      createdBy: adminId,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found or not authorized",
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if(!email || !password){
      return res.status(400).json({
        success:false,
        message:"Something Is Missing..."
      })
    }

    // 🔍 1. Check Admin
    let user = await Admin.findOne({ email }).select("+password");

    let role = null;
    let permissions = null;
    if (user) {
      role = user.role; // 👈 ADMIN or ADMINISTRATOR
    }

    // 🔍 2. If not admin → check employee
    if (!user) {
      user = await Employee.findOne({ email }).select("+password");

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      role = "EMPLOYEE";
      permissions = user.permissions;
    }

    // 🔐 3. Password check
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // 🚫 4. Admin status check
    if (role === "ADMIN" && user.status === "INACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Admin is inactive",
      });
    }

    // 🔥 5. JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        role,
        permissions, // 👈 important for employee sidebar + routes
        createdBy: role === "EMPLOYEE" ? user.createdBy : null
      },
      process.env.SECRET_KEY,
      { expiresIn: "1d" }
    );

    // 🍪 Cookie set
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // production me true
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    // 📤 response
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role,
        permissions,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};