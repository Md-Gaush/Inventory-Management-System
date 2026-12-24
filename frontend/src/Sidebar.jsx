import { MdOutlineDashboard, MdOutlineInventory } from "react-icons/md";
import { TbMessageReport } from "react-icons/tb";
import { useLocation, useNavigate } from "react-router-dom";
import { IoDuplicateOutline } from "react-icons/io5";
import { HiUsers } from "react-icons/hi";
import { PERMISSIONS } from "./lib/permissionsConfig";
import { useSelector } from "react-redux";
import { MdOutlineProductionQuantityLimits } from "react-icons/md";
import { BsBagCheck } from "react-icons/bs";
import { BsReverseLayoutTextSidebarReverse } from "react-icons/bs";
import { BsStack } from "react-icons/bs";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((store) => store.auth);

  const can = (key) => user?.role === "ADMIN" || user?.permissions?.[key];

  console.log("user ka permission",user?.permissions)
  console.log("permsission dekho",can)

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return (
      location.pathname === path || location.pathname.startsWith(path + "/")
    );
  };

  return (
    <div className="flex flex-col space-y-2">
      {/* Header */}
      <div className="h-[64px] border-b-2 flex items-center">
        <div className="relative w-full mb-2">
          {/* Left Image */}
          <img
            src="https://static.vecteezy.com/system/resources/previews/000/395/417/original/modern-company-logo-design-vector.jpg"
            alt="img"
            className="absolute left-2 top-1/2 -translate-y-1/2 h-12 w-16 border rounded-xl"
          />

          {/* Center Text */}
          <h1 className="text-center text-xl font-semibold">Rashan</h1>
        </div>
      </div>

      <h1 className="ml-3 text-sm text-gray-400">Main</h1>

      {/* Dashboard */}
      {can("dashboard") && (
        <div
          className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
   ${
     isActive("/dashboard")
       ? "bg-indigo-500/15 text-indigo-400"
       : "text-slate-600 hover:bg-indigo-500/10"
   }`}
          onClick={() => navigate("/dashboard")}
        >
          <MdOutlineDashboard />
          <h1>Dashboard</h1>
        </div>
      )}

      {/* Category */}
      {can("category") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/category")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/category/all-category")}
      >
        <IoDuplicateOutline className="text-2xl" />
        <h1>Category</h1>
      </div>
       )}

      {/* Variant */}
      {can("variant") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/variant")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/variant")}
      >
        <MdOutlineInventory className="text-2xl" />
        <h1>Variant</h1>
      </div>
        )}

      {/* Product */}
      {can("product") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/product")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/product")}
      >
        <MdOutlineProductionQuantityLimits className="text-2xl" />
        <h1>Product</h1>
      </div>
        )}

      {/* Sale */}
      {can("sale") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/sale")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/sale")}
      >
        <BsBagCheck className="text-2xl" />
        <h1>Sale</h1>
      </div>
         )}

      {/* Management */}
      {can("management") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/management")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/management")}
      >
        <HiUsers className="text-2xl" />
        <h1>User</h1>
      </div>
          )}

      {/* Report */}
      {can("report") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/report")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/report")}
      >
        <TbMessageReport className="text-2xl" />
        <h1>Report</h1>
      </div>
         )}

      {/* invoice1 */}
      {can("billinvoice") && (
      <div
        className={`flex gap-2 text-indigo-600 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/invoice1")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/invoice1")}
      >
        <BsStack className="text-2xl" />
        <h1>Bill Invoice</h1>
      </div>
           )}

      {/* invoice */}
      {can("invoice") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/invoice")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/invoice")}
      >
        <BsReverseLayoutTextSidebarReverse className="text-2xl" />
        <h1>Invoice</h1>
      </div>
          )}

         {/* new Bill */}
        {can("newbill") && (
      <div
        className={`flex gap-2 items-center mx-2 p-3 rounded-xl text-xl cursor-pointer
          ${
            isActive("/newbill")
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-slate-600 hover:bg-indigo-500/10"
          }`}
        onClick={() => navigate("/newbill")}
      >
        <BsReverseLayoutTextSidebarReverse className="text-2xl" />
        <h1>New Bill</h1>
      </div>
          )}


    </div>
  );
};

export default Sidebar;
