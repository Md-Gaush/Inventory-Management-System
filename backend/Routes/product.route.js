import express from 'express'
import { createProduct, deleteProduct, getAllProducts, getSingleProduct, updateProduct } from '../controllers/product.controller.js'
import { uploadProductImage } from '../utilities/Multer.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js'
import { authorize } from '../utilities/isAdmin.js'

const route = express.Router()

route.post('/create/product',isAuthenticate,authorize("product"),uploadProductImage,createProduct)
route.get('/singleProduct/:id',isAuthenticate,authorize("product"),getSingleProduct)
route.delete('/delete/:id',isAuthenticate,authorize("product"),deleteProduct)
route.put('/update/:id',isAuthenticate,authorize("product"),uploadProductImage,updateProduct )
route.get('/all_product',isAuthenticate,authorize("product"),getAllProducts)

export default route