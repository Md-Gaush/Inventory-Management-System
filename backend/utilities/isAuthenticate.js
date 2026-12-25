import jwt from "jsonwebtoken";

export const isAuthenticate = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    console.log("Received Token:", !!token);

    if (!token) {
      return res.status(401).json({
        message: "User Not Authenticated11",
        success: false,
      });
    }

    const decode = jwt.verify(token, process.env.SECRET_KEY);

    req.user = {
      userId: decode.userId,
      role: decode.role,
      permissions: decode.permissions || {},
      createdBy: decode.createdBy || null,
    };

    console.log("Authenticated User:", req.user);

    next();
  } catch (error) {
    console.log("Auth Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
      success: false,
    });
  }
};