import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const AdministratorProtected = () => {
  const user = useSelector((state) => state.auth.user);

  if (!user) return <Navigate to="/login" />;

  if (user.role !== "ADMINISTRATOR") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdministratorProtected;