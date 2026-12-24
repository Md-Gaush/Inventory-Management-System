import express from 'express'

import { uploadInvoiceImage, uploadInvoicePdf } from '../utilities/Multer.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js'
import { authorize } from '../utilities/isAdmin.js'
import { copyNewBillInvoice, createNewBillInvoice, deleteNewBillInvoice, getAllNewBILLInvoice, getSingleNewBillInvoice, updateNewBillInvoice } from '../controllers/newbill.controller.js'



const route = express.Router()

route.post('/create',isAuthenticate,authorize("invoice"),uploadInvoiceImage,createNewBillInvoice)
route.get('/all-invoice',isAuthenticate,authorize("invoice"),getAllNewBILLInvoice)
route.get('/single-invoice/:id',isAuthenticate,authorize("invoice"),getSingleNewBillInvoice)
route.patch('/update/:id',isAuthenticate,authorize("invoice"),uploadInvoiceImage,updateNewBillInvoice)
route.delete("/delete/:id",isAuthenticate,authorize("invoice"),deleteNewBillInvoice)
route.post("/copy/:id",isAuthenticate,authorize("invoice"),copyNewBillInvoice);
// route.post("/upload-pdf",uploadInvoicePdf,uploadInvoicePdf1);


export default route