import express, { Router } from 'express'
import { createSale, deleteSale, getAllSale, getMonthlySaleReport, getSalesByYearMonth, getSingleSale, getTodaySale, getWeeklySaleReport, updateSale } from '../controllers/sale.controller.js';
import { isAuthenticate } from '../utilities/isAuthenticate.js';
import { authorize } from '../utilities/isAdmin.js';

const route = express.Router();

route.post('/create',isAuthenticate,authorize("sale"),createSale)
route.get('/get_sale',isAuthenticate,authorize("sale"),getAllSale)
route.get('/single-sale/:id',isAuthenticate,authorize("sale"),getSingleSale)
route.put("/update/:id",isAuthenticate,authorize("sale"),updateSale);
route.delete('/delete/:id',isAuthenticate,authorize("sale"),deleteSale)

//get sale
route.get('/today_sale',isAuthenticate,authorize("sale"),getTodaySale)
route.get("/weekly-sale",isAuthenticate,authorize("sale"),getWeeklySaleReport);
route.get("/monthly-sale",isAuthenticate,authorize("sale"),getMonthlySaleReport);
route.get("/report",isAuthenticate,authorize("sale"),getSalesByYearMonth);


export default route
