export const authorize = (permissionKey) => {
  return (req, res, next) => {
    try {
      const user = req.user;
      console.log("user",user)
      if (!user) {
        return res.status(401).json({
          message: "Not authenticated",
          success: false,
        });
      }

      // 👑 ADMIN bypass all checks
      if (user.role === "ADMIN") {
        return next();
      }

      // 👷 EMPLOYEE permission check
      if (!user.permissions || !user.permissions[permissionKey]) {
        return res.status(403).json({
          message: `No permission for ${permissionKey}`,
          success: false,
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        message: "Authorization error",
        success: false,
      });
    }
  };
};