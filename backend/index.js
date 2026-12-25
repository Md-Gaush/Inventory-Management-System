import express from "express"
const app = express()
import dotenv from "dotenv"
dotenv.config()
import cors from 'cors'
import {dbConn} from './db/dbConnection.js'
import productRoute from './Routes/product.route.js'
import categoryRoute from './Routes/category.route.js'
import userRoute from './Routes/user.route.js'
import saleRoute from './Routes/sale.route.js'
import variantRoute from './Routes/variant.route.js'
import invoiceRoute from './Routes/invoice.route.js'
import billInvoiceRoute from './Routes/billInvoice.route.js'
import adminRoute from './Routes/admin.route.js'
import employeeRoute from './Routes/employee.route.js'
import newBill from './Routes/newBill.route.js'
import cookieParser from "cookie-parser";

const port =  process.env.PORT

app.use(
    cors({
      origin:"http://localhost:5173",
      credentials: true,
    })
  );

  
  // [
  //   "http://localhost:5173",
  //   "https://inventory-management-system-gamma-eosin.vercel.app" ],
  

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // ✅ REQUIRED
//middleware
app.use("/api/product", productRoute);
app.use("/api/category",categoryRoute );
app.use("/api/user",userRoute);
app.use('/api/sale',saleRoute);
app.use('/api/variant',variantRoute)
app.use('/api/invoice',invoiceRoute)
app.use('/api/billInvoice',billInvoiceRoute)
app.use('/api/admin',adminRoute)
app.use('/api/employee',employeeRoute)
app.use('/api/newbill',newBill)

app.use("/", (req, res) => {
  res.send("Backend is ready");
});

app.listen(port,()=>{
    console.log(`server is running on ${port}`)
    dbConn()
})