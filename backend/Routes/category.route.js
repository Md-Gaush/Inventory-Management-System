import express from 'express'
import { uploadCategoryImage } from '../utilities/Multer.js'
import { createCategory, deleteCategory, getAllCategory, getSingleCategory, updatedCategory } from '../controllers/category.controller.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js';
import { authorize } from '../utilities/isAdmin.js';


const route = express.Router()




route.post("/create",isAuthenticate,authorize("category"),uploadCategoryImage, createCategory);
route.get('/all_category',isAuthenticate,authorize("category"),getAllCategory)
route.delete('/category_delete/:id',isAuthenticate,authorize("category"),deleteCategory)
route.get('/getSingle/:id',isAuthenticate,authorize("category"),getSingleCategory)
route.patch("/update/:id",isAuthenticate, authorize("category"),uploadCategoryImage, updatedCategory);

export default route