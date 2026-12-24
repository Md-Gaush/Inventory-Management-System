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
import { Button } from "../ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { useNavigate } from "react-router-dom";

import useFetchTodaySale from "@/hook/useFetchTodaySale";
import { Input } from "../ui/input";
import toast from "react-hot-toast";
import axios from "axios";
import { SALE_API } from "@/lib/constant";
import { useState } from "react";

const Sale = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const { sales, refetchSales } = useFetchTodaySale();
  const [currentPage, setCurrentPage] = useState(1);
  const [saleId, setSaleId] = useState(null);
  const itemsPerPages = 10;

  const filterSales = sales.filter((sale) => {
    const term = searchTerm.toLowerCase();
    return sale?.productId?.productname?.toLowerCase().includes(term);
  });

  const totalPages = Math.ceil(filterSales.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pagination = filterSales.slice(startIndex, startIndex + itemsPerPages);

  const totalQuantity = sales.reduce((sum, sale) => {
    return sum + Number(sale.quantity);
  }, 0);
  const totalBuyPrice = sales.reduce((sum, sale) => {
    return (sum = sum + sale.buyPrice * sale.quantity);
  }, 0);
  const totalRecommonded = sales.reduce((sum, sale) => {
    return (sum = sum + sale.totalAmount);
  }, 0);
  const totalSalePrice = sales.reduce((sum, sale) => {
    return (sum = sum + sale.salePrice * sale.quantity);
  }, 0);

  const handleDelete = async (id) => {
    try {
      setSaleId(id); // 🔥 store deleting sale id
  
      const res = await axios.delete(`${SALE_API}/delete/${id}`,{withCredentials:true});
      toast.success(res.data?.message);
  
      refetchSales();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    } finally {
      setSaleId(null);
    }
  };

  return (
    <div className="flex flex-col space-y-7">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sale</h1>
        <Button
          className="p-5 cursor-pointer"
          onClick={() => navigate("/sale/add")}
        >
          Add Sale
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Sales History</CardTitle>
          <CardAction>
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Here..."
              className="p-5"
            />
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-6 text-center font-medium">
            <div className="border rounded-md p-2 bg-gray-50">
              Total Quantity:-
              <p
                className={`${
                  totalQuantity > 0 ? "text-green-400" : "text-gray-700"
                }`}
              >
                {totalQuantity}
              </p>
            </div>
            {/* <div className="border rounded-md p-2 bg-gray-50">
              Total Buy Price:-
              <p
                className={`${
                  totalBuyPrice > 0 ? "text-green-400" : "text-gray-700"
                }`}
              >
                {totalBuyPrice}
              </p>
            </div> */}

            <div className="border rounded-md p-2 bg-gray-50">
              Total Sale Price:-
              <p
                className={`${
                  totalSalePrice > 0 ? "text-green-400" : "text-gray-700"
                }`}
              >
                {totalSalePrice}
              </p>
            </div>
            <div className="border rounded-md p-2 bg-gray-50">
              Total  Price:-
              <p
                className={`${
                  totalRecommonded > 0 ? "text-green-400" : "text-gray-700"
                }`}
              >
                {totalRecommonded}
              </p>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-300">
                <TableHead className="">Date</TableHead>
                <TableHead className="">Product</TableHead>
                <TableHead className="">Quantity</TableHead>
                {/* <TableHead>Buy Price</TableHead> */}

                <TableHead>Sale Price</TableHead>
                {/* <TableHead>Recommended Price</TableHead> */}
                <TableHead>Total Sale </TableHead>
                <TableHead>Profit Margin </TableHead>
                <TableHead className="text-right">ACTION</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filterSales.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-gray-500">
                    Yet no sale
                  </TableCell>
                </TableRow>
              ) : (
                pagination.map((sale, index) => (
                  <TableRow key={sale._id || index}>
                    <TableCell className="capitalize">
                      {sale.createdAt?.split("T")[0]}
                    </TableCell>
                    <TableCell>{sale?.productId?.productname}</TableCell>
                    <TableCell>{sale.quantity}</TableCell>
                    {/* <TableCell>₹ {sale.buyPrice}</TableCell> */}

                    <TableCell>₹ {sale.salePrice}</TableCell>
                    {/* <TableCell>₹ {sale.choosePrice}</TableCell> */}
                    <TableCell>₹ {sale.totalAmount}</TableCell>
                    <TableCell
                      className={`font-semibold ${
                        sale.profitMargin > 0
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {Number(sale.profitMargin).toFixed(2)}%
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex gap-3 justify-end">
                        <FaEdit
                          onClick={() => navigate(`/sale/add/${sale._id}`)}
                          className="text-green-400 text-2xl cursor-pointer"
                        />
                        {saleId === sale._id ? (
  <svg
    className="animate-spin h-6 w-6 text-red-400"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
      fill="none"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
    />
  </svg>
) : (
  <MdDeleteForever
    onClick={() => handleDelete(sale._id)}
    className="text-red-400 text-2xl cursor-pointer"
  />
)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
         {
          sales.length > itemsPerPages && (
            <TableFooter>
            <TableRow>
              <TableCell colSpan={9} className="p-4">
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
    </div>
  );
};

export default Sale;
