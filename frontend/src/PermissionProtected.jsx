import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const PermissionProtected = ({ permission }) => {
  const { user } = useSelector((store) => store.auth);

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === "ADMIN") return <Outlet />;

  if (user.permissions?.[permission] !== true) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PermissionProtected;