import { Outlet } from "react-router-dom";

const CategoryLayout = () => {
  return (
    <div className="p-4">
      <Outlet />
    </div>
  );
};

export default CategoryLayout;