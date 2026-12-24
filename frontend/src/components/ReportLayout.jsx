// ReportLayout.jsx
import { Outlet } from "react-router-dom";

const ReportLayout = () => {
  return (
    <div className="p-4">
      <Outlet />
    </div>
  );
};

export default ReportLayout;