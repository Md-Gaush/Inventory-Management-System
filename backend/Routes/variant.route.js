import express from 'express'
import { allVariant, createVariant, deleteVariant, getSingleVariant, updateVariant } from '../controllers/variant.controller.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js'
import { authorize } from '../utilities/isAdmin.js'


const route = express.Router()

route.post('/create',isAuthenticate,authorize("variant"),createVariant)
route.get('/all-variant',isAuthenticate,authorize("variant"),allVariant)
route.get('/single-variant/:id',isAuthenticate,authorize("variant"),getSingleVariant)
route.patch('/update/:id',isAuthenticate,authorize("variant"),updateVariant)
route.delete("/delete/:id",isAuthenticate,authorize("variant"),deleteVariant)


export default route