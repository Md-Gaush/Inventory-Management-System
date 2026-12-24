import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { useSelector } from "react-redux";
import useFetchTodaySale from "@/hook/useFetchTodaySale";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { SALE_API } from "@/lib/constant";
import toast from "react-hot-toast";
import { IoArrowBackOutline } from "react-icons/io5";
import { useState } from "react";

const ReportTable = () => {
  const navigate = useNavigate();
  const { sales, refetchSales } = useFetchTodaySale();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPages = 10;
  const { filteredSales,isFilterApplied } = useSelector((store) => store.filter);
  

  const activeSales = isFilterApplied ? filteredSales : sales;

  const totalPages = Math.ceil(activeSales.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pagination = activeSales.slice(startIndex, startIndex + itemsPerPages);


  const totalQuantity = activeSales.reduce((sum, sale) => {
    return sum + Number(sale.quantity);
    }, 0);
const totalBuyPrice = activeSales.reduce((sum,sale)=>{
  return  sum = sum + (sale.buyPrice * sale.quantity)
    },0)
const totalRecommonded = activeSales.reduce((sum,sale)=>{
  return sum = sum + sale.totalAmount
    },0) 

const totalSalePrice = activeSales.reduce((sum,sale)=>{
return sum = sum + (sale.salePrice * sale.quantity)
    },0)

// delete
const handleDelete = async (id) => {
  try {
    const res = await axios.delete(`${SALE_API}/delete/${id}`,{withCredentials:true});
    toast.success(res.data?.message);
    refetchSales();
  } catch (error) {
    toast.error(error?.response?.data?.message);
  }
    };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          <div className="flex flex-col space-y-2">
            <h1 className="cursor-pointer" onClick={() => navigate(-1)}>
            <IoArrowBackOutline className="text-2xl" />
            </h1>
            <h1>Sales History</h1>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
           <div className="grid grid-cols-4 gap-4 mb-6 text-center font-medium">
            <div className="border rounded-md p-2 bg-gray-50">
              Total Quantity:-
              <p className={`${totalQuantity > 0 ? 'text-green-400':"text-gray-700"}`}>{totalQuantity}</p>
              </div>
            <div className="border rounded-md p-2 bg-gray-50"
            >Total Buy Price:-
             <p className={`${totalBuyPrice > 0 ? 'text-green-400':"text-gray-700"}`}>
              {totalBuyPrice}</p>
            </div>
            <div className="border rounded-md p-2 bg-gray-50">
              Total Sale Price:-
              <p className={`${totalSalePrice > 0 ? 'text-green-400':"text-gray-700"}`}>
                {totalSalePrice}</p>
              </div>
            <div className="border rounded-md p-2 bg-gray-50">
            Total Recommended Price:-
            <p className={`${totalRecommonded > 0 ? 'text-green-400':"text-gray-700"}`}>
              {totalRecommonded}</p>
            </div>
          </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-300">
              <TableHead className="">Date</TableHead>
              <TableHead className="">Product</TableHead>
              <TableHead className="">Quantity</TableHead>
              <TableHead>Buy Price</TableHead>

              <TableHead>Sale Price</TableHead>
              <TableHead>Recommended Price</TableHead>
              <TableHead>Total Sale </TableHead>
              <TableHead>Profit Margin </TableHead>
              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {activeSales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-gray-500">
                  Yet no sale
                </TableCell>
              </TableRow>
            ) : (
              activeSales.map((sale, index) => (
                <TableRow key={sale._id || index}>
                  <TableCell className="capitalize">
                    {sale.createdAt?.split("T")[0]}
                  </TableCell>
                  <TableCell>{sale?.productId?.productname}</TableCell>
                  <TableCell>{sale.quantity}</TableCell>
                  <TableCell>₹ {sale.buyPrice}</TableCell>

                  <TableCell>₹ {sale.salePrice}</TableCell>
                  <TableCell>₹ {sale.choosePrice}</TableCell>
                  <TableCell>₹ {sale.totalAmount}</TableCell>
                  <TableCell
                    className={`font-semibold ${
                      sale.profitMargin > 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {Number(sale.profitMargin).toFixed(2)}%
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex gap-3 justify-end">
                      <FaEdit 
                       onClick={() => navigate(`/sale/add/${sale._id}`)}
                      className="text-green-400 text-2xl cursor-pointer" />
                      <MdDeleteForever 
                       onClick={() => handleDelete(sale._id)}
                      className="text-red-400 text-2xl cursor-pointer" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>

          {
            pagination.length > 10 && (
              <TableFooter>
            <TableRow>
              <TableCell colSpan={12} className="p-4">
                <Pagination>
                  <PaginationContent>
                    {/* Previous */}
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                      />
                    </PaginationItem>

                    {/* Page Numbers */}
                    {Array.from({ length: totalPages }, (_, i) => (
                      <PaginationItem key={i}>
                        <PaginationLink
                          isActive={currentPage === i + 1}
                          onClick={() => setCurrentPage(i + 1)}
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                    {/* Next */}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </TableCell>
            </TableRow>
          </TableFooter>
            )
          }

          

        </Table>
      </CardContent>
    </Card>
  );
};

export default ReportTable;
