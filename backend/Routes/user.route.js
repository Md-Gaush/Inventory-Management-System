import express from 'express'
import { createUser, deleteUser, GetAllUser, GetSingleUser, loginUser, logout, updateUser } from '../controllers/user.controller.js'
import { isAuthenticate } from '../utilities/isAuthenticate.js'
const route = express.Router()

route.post('/create',createUser )
route.post('/login',loginUser)
route.get('/logout',logout)
route.get('/all-user',GetAllUser)
route.get('/single-user/:id',GetSingleUser)
route.patch('/update/:id',updateUser)
route.delete("/delete/:id",deleteUser)


export default route