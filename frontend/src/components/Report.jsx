import React, { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Label } from "./ui/label";
import YearMonthFilter from "./YearMonthFilter";
import { AiOutlineShop } from "react-icons/ai";
import { MdFormatListBulletedAdd } from "react-icons/md";
import { BiCategoryAlt } from "react-icons/bi";
import { IoBagHandle } from "react-icons/io5";
import { HiOutlineCube } from "react-icons/hi";
import { FaBagShopping } from "react-icons/fa6";
import { GiPayMoney } from "react-icons/gi";
import { FaMoneyCheckDollar } from "react-icons/fa6";
import { useSelector } from "react-redux";
import useFetchTodaySale from "@/hook/useFetchTodaySale";
import { useNavigate } from "react-router-dom";

const Report = () => {
  const navigate = useNavigate();
  const { todaySale, sales } = useFetchTodaySale();
  console.log("todaySale",todaySale)

  const { categories } = useSelector((store) => store.categories);
  const { products } = useSelector((store) => store.products);

  const { filteredSales, isFilterApplied } = useSelector(
    (store) => store.filter
  );

  console.log("data dekhna hai filter", filteredSales, isFilterApplied);

  const activeSales = isFilterApplied ? filteredSales : sales;

  const totalSaleQuantity = activeSales.reduce(
    (total, sale) => total + sale.quantity,
    0
  );
  const totalBuyPrice = activeSales.reduce(
    (total, sale) => total + sale.buyPrice * sale.quantity,
    0
  );

  const totalSaleAmount = activeSales.reduce(
    (total, sale) => total + sale.totalAmount,
    0
  );

  let totalSaleByPrice = 0
  let totalSalePrice = 0
  for (let sale of sales) {
    totalSaleByPrice += Number(sale.buyPrice || 0) * Number(sale.quantity || 0);
    totalSalePrice += Number(sale.salePrice || 0) * Number(sale.quantity || 0);
  }


  let totalQuantity = 0;
  let totalCost = 0;
  let totalSaleCost = 0;
  for (let product of products) {
    totalQuantity = totalQuantity + product.stock;
    totalCost += product.stock * product.price;
    totalSaleCost += product.stock * product.sale;
  }
  let totalProduct = totalSaleQuantity + totalQuantity;

  return (
    <div className="flex flex-col space-y-6 mb-10 ">
      <h1 className="text-3xl font-semibold">Report</h1>

      <YearMonthFilter />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card
          onClick={() =>
            navigate("/report/view")
          }
        >
          <CardContent className="p-3 cursor-pointer">
            <div className="flex items-center gap-2">
              <div className="bg-blue-100 rounded-full">
                <AiOutlineShop className="text-4xl m-3 text-amber-500 " />
              </div>

              <h1 className="text-xl text-green-800">View List items</h1>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <MdFormatListBulletedAdd className="text-4xl m-3 text-green-400 " />
              </div>
              <div className="grid">
                <h1 className="text-xl ">Total Products List</h1>
                <h1 className="text-2xl">{products.length}</h1>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <BiCategoryAlt className="text-4xl m-3 text-indigo-400 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Total Category</h1>
                <h1 className="text-2xl">{categories.length}</h1>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <IoBagHandle className="text-4xl m-3 text-green-400 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Today's Sales</h1>
                <h1 className="text-2xl">{todaySale}</h1>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <AiOutlineShop className="text-4xl m-3 text-amber-800 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Total Quantity</h1>
                <h1 className="text-2xl">{totalProduct}</h1>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <HiOutlineCube className="text-4xl m-3 text-red-400 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Remaining Quantity</h1>
                <h1 className="text-2xl">{totalQuantity}</h1>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <FaBagShopping className="text-4xl m-3 text-green-800 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Total Sales</h1>
                <h1 className="text-2xl">{totalSaleQuantity}</h1>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <GiPayMoney className="text-4xl m-3 text-red-400 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Total Cost Price</h1>
                <h1 className="text-2xl">
                  {isFilterApplied ? totalBuyPrice  : (totalCost + totalSaleByPrice)}
                </h1>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <FaMoneyCheckDollar className="text-4xl m-3 text-green-900 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Sales Price</h1>
                <h1 className="text-2xl">
                  {isFilterApplied ? totalSaleAmount : (totalSaleCost + totalSalePrice)}
                </h1>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
      
    </div>
  );
};

export default Report;
