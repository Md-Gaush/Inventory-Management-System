import express from 'express'
import { isAuthenticate } from '../utilities/isAuthenticate.js';

import { createEmployee, deleteEmployee, getAllMyEmployee, getSingleEmployee, updateEmployee } from '../controllers/employee.controller.js';
import { authorize } from '../utilities/isAdmin.js';

const router = express.Router();

router.post("/create", isAuthenticate,authorize("management"),createEmployee);
router.get("/getAllEmployee",isAuthenticate,authorize("management"),getAllMyEmployee )
router.put("/update/:id",isAuthenticate,authorize("management"),updateEmployee);
router.get("/:id",isAuthenticate,authorize("management"), getSingleEmployee );
router.delete("/delete/:id", isAuthenticate,authorize("management"),deleteEmployee);

export default router;