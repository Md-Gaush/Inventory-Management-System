import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import Products from "./components/Products";
import Inventory from "./components/Inventory";
import Report from "./components/Report";
import AllCategory from "./components/category/AllCategory";
import AddCategory from "./components/category/AddCategory";
import CategoryLayout from "./components/category/CategoryLayout";
import MangementLayout from "./components/Mangement/MangementLayout";
import All from "./components/Mangement/All";
import Add from "./components/Mangement/Add";
import Protected from "./Protected";
import Login from "./components/login/Login";
import NotFound from "./NotFound";
import SaleLayout from "./components/Sale/SaleLayout";
import Sale from "./components/Sale/Sale";
import AddSale from "./components/Sale/AddSale";
import ReportTable from "./components/ReportTable";
import PermissionProtected from "./PermissionProtected";
import { PERMISSIONS } from "./lib/permissionsConfig";
import InventoryLayout from "./components/InventoryLayout";
import ReportLayout from "./components/ReportLayout";
import HomeRedirect from "./HomeRedirect";
import AllVariant from "./components/Variant/AllVariant";
import AddVariant from "./components/Variant/AddVariant";
import VariantLayout from "./components/Variant/VariantLayout";
import InvoiceLayout from "./components/Invoice/InvoiceLayout";
import AllInvoice from "./components/Invoice/AllInvoice";
import AddInvoice from "./components/Invoice/AddInvoice";
import InvoicePrint from "./components/Invoice/InvoicePrint";
import Invoice1Layout from "./components/Invoice1/Invoice1Layout";

import AddInvoice1 from "./components/Invoice1/AddInvoice1";
import AllInvoice1 from "./components/Invoice1/AllInvoice1";
import BillInvoicePrint from "./components/Invoice1/BillInvoicePrint";
import AdminLayout from "./admin/AdminLayout";
import AllAdmin from "./admin/AllAdmin";
import AddAdmin from "./admin/AddAdmin";
import AdministratorProtected from "./AdministratorProtected";
import NewBillLayout from "./components/newbill/NewBillLayout";
import AllNewBill from "./components/newbill/AllNewBill";
import AddNewBill from "./components/newbill/AddNewBill";
import NewBillPrint from "./components/newbill/NewBillPrint";

function App() {
  return (
    <>
  

      <Routes>
        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />

        {/* SUPER ADMIN */}
        <Route element={<AdministratorProtected />}>
          <Route path="/administrator" element={<AdminLayout />}>
            <Route index element={<AllAdmin />} />
            <Route path="add" element={<AddAdmin />} />
            <Route path="add/:id" element={<AddAdmin />} />
          </Route>
        </Route>

        {/* NORMAL APP */}
        <Route element={<Layout />}>
          <Route index element={<HomeRedirect />} />

          <Route element={<PermissionProtected permission={PERMISSIONS.DASHBOARD} />}>
          <Route path="dashboard" element={<Dashboard />} />
          </Route>
          
          {/* CATEGORY */}
          <Route element={<PermissionProtected permission={PERMISSIONS.CATEGORY} />}>
           <Route path="category" element={<CategoryLayout />}>
             <Route index element={<AllCategory />} /> {/* /category */}
             <Route path="all-category" element={<AllCategory />} />
             <Route path="add-category" element={<AddCategory />} />
             <Route path="add-category/:id" element={<AddCategory />} />
           </Route>
          </Route>
         
          <Route element={<PermissionProtected permission={PERMISSIONS.VARIANT} />}>
          <Route path="variant" element={<VariantLayout />}>
            <Route index element={<AllVariant />} />
            <Route path="all-variant" element={<AllVariant />} />
            <Route path="add-variant" element={<AddVariant />} />
            <Route path="add-variant/:id" element={<AddVariant />} />
          </Route>
          </Route>

          <Route element={<PermissionProtected permission={PERMISSIONS.PRODUCT} />}>
          <Route path="product" element={<InventoryLayout />}>
            <Route index element={<Inventory />} />
            <Route path="add-products" element={<Products />} />
            <Route path="add-products/:id" element={<Products />} />
          </Route>
          
          </Route>


          <Route element={<PermissionProtected permission={PERMISSIONS.SALE} />}>
          <Route path="sale" element={<SaleLayout />}>
            <Route index element={<Sale />} />
            <Route path="add" element={<AddSale />} />
            <Route path="add/:id" element={<AddSale />} />
          </Route>
          </Route>
     
          <Route element={<PermissionProtected permission={PERMISSIONS.MANAGEMENT} />}>
          <Route path="management" element={<MangementLayout />}>
  <Route index element={<All />} />
  <Route path="add" element={<Add />} />
  <Route path="add/:id" element={<Add />} />
           </Route>
           </Route>
        
           <Route element={<PermissionProtected permission={PERMISSIONS.REPORT} />}>
           <Route path="report" element={<ReportLayout />}>
  <Route index element={<Report />} />
  <Route path="view" element={<ReportTable />} />
            </Route>
            </Route>
 
            <Route element={<PermissionProtected permission={PERMISSIONS.BILLINVOICE} />}>
            <Route path="invoice1" element={<Invoice1Layout />}>
  <Route index element={<AllInvoice1 />} />
  <Route path="add" element={<AddInvoice1 />} />
  <Route path="add/:id" element={<AddInvoice1 />} />
  <Route path="print" element={<BillInvoicePrint />} />
           </Route>
           </Route>

           <Route element={<PermissionProtected permission={PERMISSIONS.INVOICE} />}>
            <Route path="invoice" element={<InvoiceLayout />}>
  <Route index element={<AllInvoice />} />
  <Route path="add" element={<AddInvoice />} />
  <Route path="add/:id" element={<AddInvoice />} />
  <Route path="print" element={<InvoicePrint />} />
             </Route>
             </Route>

             <Route element={<PermissionProtected permission={PERMISSIONS.NEWBILL} />}>
             <Route path="newbill" element={<NewBillLayout />}>
              <Route index element={<AllNewBill />} />
                <Route path="add" element={<AddNewBill />} />
                <Route path="add/:id" element={<AddNewBill />} />
                <Route path="print" element={<NewBillPrint />} />
             </Route>
             </Route>
            

        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
