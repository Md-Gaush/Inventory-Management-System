import express from 'express'
import { copyInvoice, createInvoice, deleteInvoice, getAllInvoice, getSingleInvoice, updateInvoice, uploadInvoicePdf1 } from '../controllers/invoice.controller.js'
import { uploadInvoiceImage, uploadInvoicePdf } from '../utilities/Multer.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js'
import { authorize } from '../utilities/isAdmin.js'



const route = express.Router()

route.post('/create',isAuthenticate,authorize("invoice"),uploadInvoiceImage,createInvoice)
route.get('/all-invoice',isAuthenticate,authorize("invoice"),getAllInvoice)
route.get('/single-invoice/:id',isAuthenticate,authorize("invoice"),getSingleInvoice)
route.patch('/update/:id',isAuthenticate,authorize("invoice"),uploadInvoiceImage,updateInvoice)
route.delete("/delete/:id",isAuthenticate,authorize("invoice"),deleteInvoice)
route.post("/copy/:id",isAuthenticate,authorize("invoice"),copyInvoice);
route.post("/upload-pdf",uploadInvoicePdf,uploadInvoicePdf1);


export default route