import { FaMoneyCheckDollar, FaNoteSticky } from "react-icons/fa6";
import { FaCompressArrowsAlt } from "react-icons/fa";
import { LuDollarSign } from "react-icons/lu";
import { BsFillFileEarmarkSpreadsheetFill } from "react-icons/bs";
import { Card, CardContent } from "./ui/card";
import { GiPayMoney } from "react-icons/gi";
import { useSelector } from "react-redux";
import useFetchTodaySale from "@/hook/useFetchTodaySale";
import useFetchVariant from "@/hook/useFetchVariant";

const Dashboard = () => {
  const { sales } = useFetchTodaySale();
  
  const { todaySale, weeklySale, weekRange, monthlySale, monthInfo } =
    useFetchTodaySale();
    useFetchVariant()

  const { categories } = useSelector((store) => store.categories);
  const { products } = useSelector((store) => store.products);

 console.log("today sale",todaySale)

  const totalSaleQuantity = sales.reduce((total, sale) => {
    return total + sale.quantity;
  }, 0);
  console.log("Pura Sale dekho", sales);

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
  let totalProduct = totalSaleQuantity + totalQuantity

  const formatDate = (date) => {
    if (!date) return "--";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    
    <div className="flex flex-col space-y-2 mb-5">

      <div className="flex flex-col space-y-1  mt-3 mb-8">
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <p className="">Your main content goes here…</p>
      </div>

      <div className=" grid grid-cols-1 lg:grid-cols-3 gap-4">

        <div className="border-red-400">
          <div className="flex gap-3 items-start justify-center p-7 bg-red-100 rounded-xl">
            <div className="border bg-red-700 rounded-xl m-2">
              <FaNoteSticky className="text-4xl text-white p-2" />
            </div>

            <div className="flex flex-col space-y-2">
              <h1 className="text-xl">Total Products List</h1>

              <h1 className="text-3xl font-bold">{products.length}</h1>
            </div>
          </div>
        </div>

        <div className="border-green-400">
          <div className="flex gap-3 items-start justify-center p-7 bg-green-300 rounded-xl">
            <div className="border bg-amber-500 rounded-xl m-2">
              <FaCompressArrowsAlt className="text-4xl text-white p-2" />
            </div>

            <div className="flex flex-col space-y-1">
              <h1 className="text-xl">Total Categories</h1>
              <div className="flex flex-col space-y-1">
                <h1 className="text-3xl font-bold">{categories.length}</h1>
              </div>
            </div>
          </div>
        </div>

        <div className="border-blue-400">
          <div className="flex gap-3 items-start justify-center p-7 bg-blue-100 rounded-xl">
            <div className="border bg-blue-700 rounded-xl m-2">
              <LuDollarSign className="text-4xl text-white p-2" />
            </div>

            <div className="flex flex-col space-y-1">
              <h1 className="text-xl">Today's Sales</h1>
              <h1 className="text-3xl font-bold">{todaySale}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className=" grid grid-cols-1 lg:grid-cols-3 gap-4 mt-3">
        <div className="border-green-400">
          <div className="flex gap-3 items-start justify-center p-7 bg-green-300 rounded-xl">
            <div className="border bg-amber-500 rounded-xl m-2">
              <FaCompressArrowsAlt className="text-4xl text-white p-2" />
            </div>

            <div className="flex flex-col space-y-1">
              <h1 className="text-xl">Total</h1>
              <div className="flex flex-col space-y-1">
                <h1 className="text-3xl font-bold">
                {totalProduct} <span className="text-amber-600">QTY</span>{" "}
                </h1>
              </div>
            </div>
          </div>
        </div>

        <div className="border-red-400">
          <div className="flex gap-3 items-start justify-center p-7 bg-red-100 rounded-xl">
            <div className="border bg-red-700 rounded-xl m-2">
              <FaNoteSticky className="text-4xl text-white p-2" />
            </div>

            <div className="flex flex-col space-y-1">
              <h1 className="text-xl">Remainig Quantity</h1>

              <h1 className="text-3xl font-bold">
                {totalQuantity} <span className="text-amber-600">QTY</span>{" "}
              </h1>
            </div>
          </div>
        </div>

        <div className="border-blue-400">
          <div className="flex gap-3 items-start justify-center p-7 bg-blue-100 rounded-xl">
            <div className="border bg-blue-700 rounded-xl m-2">
              <LuDollarSign className="text-4xl text-white p-2" />
            </div>

            <div className="flex flex-col space-y-1">
              <h1 className="text-xl">Sales</h1>
              <h1 className="text-3xl font-bold">
                {totalSaleQuantity} <span className="text-amber-600">QTY</span>{" "}
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className=" grid grid-cols-1 lg:grid-cols-2 gap-4 mt-3">
        <div className="border-green-400">
          <div className="flex gap-3 items-center justify-start p-7 bg-green-100 rounded-xl">
            <div className="border bg-amber-500 rounded-xl m-2">
              <FaCompressArrowsAlt className="text-6xl text-white p-2" />
            </div>

            <div className="flex flex-col gap-1">
              <h1 className="font-semibold text-lg">Weekly Sales Report</h1>

              <h1 className="text-sm text-gray-700">
                Week: {formatDate(weekRange?.start)} -{" "}
                {formatDate(weekRange?.end)}
              </h1>

              <h1 className="text-sm font-medium">
                Sales: ₹{weeklySale?.totalSaleAmount || 0} / Profit: ₹
                {weeklySale?.totalProfit || 0}
              </h1>

              <h1 className="text-sm">
              Transactions: {weeklySale?.totalTransactions || 0}
              </h1>
            </div>
          </div>
        </div>

        <div className="border-blue-400">
          <div className="flex gap-3 items-center justify-start p-7 bg-blue-200 rounded-xl">
            <div className="border bg-blue-700 rounded-xl m-2">
              <LuDollarSign className="text-6xl text-white p-2" />
            </div>

            <div className="flex flex-col">
              <h1>Monthly Sales Report</h1>

              <h1>
                Month: {monthInfo?.name} {monthInfo?.year}
              </h1>

              <h1>
                Sales: ₹{monthlySale?.totalSaleAmount || 0} / Profit: ₹
                {monthlySale?.totalProfit || 0}
              </h1>

              <h1>Transactions: {monthlySale?.totalTransactions || 0}</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 rounded-full">
                <GiPayMoney className="text-4xl m-3 text-red-400 " />
              </div>
              <div className="grid">
                <h1 className="text-xl text-green-800">Total Cost Price</h1>
                <h1 className="text-2xl">{totalCost + totalSaleByPrice}</h1>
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
                <h1 className="text-2xl">{totalSaleCost + totalSalePrice}</h1>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
};

export default Dashboard;
