import express from 'express'
import { uploadInvoiceImage } from '../utilities/Multer.js'
import { copyBillInvoice, createBillInvoice, deleteBillInvoice, getAllBILLInvoice, getSingleBillInvoice, updateBillInvoice } from '../controllers/billInvoice.controller.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js'
import { authorize } from '../utilities/isAdmin.js'



const route = express.Router()

route.post('/create',isAuthenticate,authorize("billinvoice"),uploadInvoiceImage,createBillInvoice)
route.get('/all-invoice',isAuthenticate,authorize("billinvoice"),getAllBILLInvoice)
route.get('/single-invoice/:id',isAuthenticate,authorize("billinvoice"),getSingleBillInvoice)
route.patch('/update/:id',isAuthenticate,authorize("billinvoice"),uploadInvoiceImage,updateBillInvoice)
route.delete("/delete/:id",isAuthenticate,authorize("billinvoice"),deleteBillInvoice)
route.post("/copy/:id",isAuthenticate,authorize("billinvoice"),copyBillInvoice);



export default route