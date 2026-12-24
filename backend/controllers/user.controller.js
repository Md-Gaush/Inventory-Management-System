import User from "../model/user.model.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

// create user
export const createUser = async (req, res) => {
  try {
    const { name, email, phone, password, permissions } = req.body;

    // ✅ Validation
    if (!name || !email  || !password) { //|| !phone
      return res.status(400).json({
        message: "Required fields are missing",
        success: false,
      });
    }

    // ✅ Email check
    const existUser = await User.findOne({ email });
    if (existUser) {
      return res.status(409).json({
        message: "User already exists",
        success: false,
      });
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Create user
    await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      permissions, // 👈 directly save
    });

    return res.status(201).json({
      message: "User created successfully",
      success: true,
    });
  } catch (error) {
    console.error("Create User Error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// login User
export const loginUser = async(req,res)=>{
    try {
       const {email,password} = req.body
   
       if(!email || !password){
        return res.status(409).json({
            message:"Something is missing...",
            success:false
        })
       };
       const user = await User.findOne({ email }).select("+password");
       if(!user){
        return res.status(400).json({
            message: "Incorrect email and password",
            success: false,
          });
       }
     const isPassMatch = await bcrypt.compare(password,user.password)
     if(!isPassMatch){
        return res.status(400).json({
            message: "Incorrect email and password",
            success: false,
        })
     }

     const tokenData = {
        userId:user._id
     }

     const token = await jwt.sign(tokenData,process.env.SECRET_KEY,{expiresIn:"1d"})

     user.password = undefined;

     return res.status(200).cookie("token",token,
        {
         maxAge:1*24*60*60*1000,
         httpOnly:true,
         secure: false,
         sameSite: "strict",
       }
    )
     .json({
        message:`Welcome Back ${user.name}`,
        success:true,
        data:user
     })

    } catch (error) {
        return res.status(500).json({
            message:"Internal Server Error",
            success:false
        })
    }
}

// logout
export const logout = async (req, res) => {
    try {
      return res
        .status(200)
        .clearCookie("token", {
          httpOnly: true,
          sameSite: "strict",
          secure: false, // production me true
        })
        .json({
          message: "Logout successfully",
          success: true,
        });
    } catch (error) {
      return res.status(500).json({
        message: "Internal Server Error",
        success: false,
      });
    }
  };

// Admin update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, password, permissions } = req.body;

    // ✅ Check user exists
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    // ✅ Email duplicate check (exclude current user)
    if (email && email !== existingUser.email) {
      const emailUsed = await User.findOne({ email });
      if (emailUsed) {
        return res.status(409).json({
          message: "Email already in use",
          success: false,
        });
      }
    }

    // ✅ Build update object safely
    const updatedUser = {};

    if (name) updatedUser.name = name;
    if (email) updatedUser.email = email;
    if (phone) updatedUser.phone = phone;
    if (permissions) updatedUser.permissions = permissions;

    // ✅ Password optional
    if (password) {
      updatedUser.password = await bcrypt.hash(password, 10);
    }

    // ✅ Update user
    await User.findByIdAndUpdate(id, updatedUser, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      message: "User updated successfully",
      success: true,
    });
  } catch (error) {
    console.error("Update User Error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}; 

// get Single USer 
export const GetSingleUser = async(req,res)=>{
  try {
    const {id} = req.params
    const user = await User.findById(id)
    if(!user){
      return res.status(404).json({
        message:"User Not Founded",
        success:false
      })
    };
    return res.status(200).json({
      success:true,
      data:user
    })
  } catch (error) {
    return res.status(500).json({
      message:"Internal Server Error",
      success:false
    })
  }
}

// get All User
export const GetAllUser = async(req,res)=>{
  try {
      const user = await User.find().sort({ createdAt: -1 });
      return res.status(200).json({
         success:true,
         data:user
      })
  } catch (error) {
    return res.status(500).json({
      message:"Internal Server Error",
      success:false
    })
  }
}

// delete User
export const deleteUser = async(req,res)=>{
  try {
    const {id} = req.params
    const deleteUser = await User.findByIdAndDelete(id)
    return res.status(200).json({
      success:true,
      message:"User Deleted Successfully..."
    })
  } catch (error) {
    return res.status(500).json({
      message:"Internal Server Error",
      success:false
    })
  }
}
  