// InventoryLayout.jsx
import { Outlet } from "react-router-dom";

const InventoryLayout = () => {
  return (
    <div className="p-4">
      <Outlet />
    </div>
  );
};

export default InventoryLayout;