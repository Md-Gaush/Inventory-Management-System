import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { PERMISSIONS } from "./lib/permissionsConfig";

const HomeRedirect = () => {
  const user = useSelector((state) => state.auth.user);

   const canAccess = (user, permission) => {
    if (!user) return false;
    if (user.role === "ADMIN") return true;
    return user.permissions?.[permission] === true;
  };

  if (!user) return <Navigate to="/login" />;

  if (user.role === "ADMINISTRATOR") {
    return <Navigate to="/administrator" />;
  }

  // ADMIN / EMPLOYEE
  const ROUTE_PRIORITY = [
    { path: "/dashboard", permission: PERMISSIONS.DASHBOARD },
    { path: "/category", permission: PERMISSIONS.CATEGORY },
    { path: "/variant", permission: PERMISSIONS.VARIANT },
    { path: "/product", permission: PERMISSIONS.PRODUCT },
    { path: "/sale", permission: PERMISSIONS.SALE },
    { path: "/invoice1", permission: PERMISSIONS.BILLINVOICE },
    { path: "/invoice", permission: PERMISSIONS.INVOICE },
    { path: "/management", permission: PERMISSIONS.MANAGEMENT },
    { path: "/report", permission: PERMISSIONS.REPORT },
  ];
  const firstAllowed = ROUTE_PRIORITY.find((r) =>
    canAccess(user, r.permission)
  );
  return <Navigate to={firstAllowed?.path || "/login"} replace />;
};

export default HomeRedirect;