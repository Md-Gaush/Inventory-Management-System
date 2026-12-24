import express from "express";
import { createAdmin, deleteAdmin, getAllAdmins, getSingleAdmin, loginAdmin, logoutAdmin, updateAdmin } from "../controllers/admin.controller.js";
import { isAuthenticate } from "../utilities/isAuthenticate.js";
import { loginUser } from "../controllers/employee.controller.js";


const router = express.Router();

router.post("/create", createAdmin);
router.post("/login", loginUser);
router.get("/logout", logoutAdmin);

router.get("/all", isAuthenticate, getAllAdmins);
router.get("/single/:id", isAuthenticate, getSingleAdmin);
router.put("/update/:id", isAuthenticate, updateAdmin);
router.delete("/delete/:id", isAuthenticate, deleteAdmin);

export default router;