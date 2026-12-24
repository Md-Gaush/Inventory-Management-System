import React, { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";
import { useSelector } from "react-redux";
import useFetchVariant from "@/hook/useFetchVariant";
import toast from "react-hot-toast";
import axios from "axios";
import { VARIANT_API } from "@/lib/constant";

const AllVariant = () => {
  const { fetchVariant } = useFetchVariant();
  const navigate = useNavigate();
  const { variant } = useSelector((state) => state.variant);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPages = 10;
  const [loadingId, setLoadingId] = useState(null);

  // filter
  const filterVariant = variant.filter((item) => {
    const term = searchTerm.toLowerCase();
  
    return (
      item?.size?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filterVariant?.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pageination = filterVariant.slice(
    startIndex,
    startIndex + itemsPerPages
  );

  // delete variant
  const handleDelete = async (id) => {
    try {
      setLoadingId(id);
      const res = await axios.delete(`${VARIANT_API}/delete/${id}`,{withCredentials:true});
      toast.success(res?.data?.message || "Deleted Successfully...");
      fetchVariant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete Error");
    } finally {
      setLoadingId(null);
    }
  };

  console.log("variant term", variant);

  return (
    <div className="w-full flex flex-col space-y-5 bg-white p-5 min-h-screen">
      <div className="flex items-center justify-between ">
        <div className="flex flex-col space-y-0.5">
          <h1 className="text-xl sm:text-3xl">Variant</h1>
          <p className="text-sm sm:text-xl">Manage your Variant</p>
        </div>
        <Button
          className="p-6 cursor-pointer"
          onClick={() => navigate("add-variant")}
        >
          Add Variant
        </Button>
      </div>

      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between  ">
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search Here..."
          className="p-5 w-fit"
        />
      </div>

      <div className="mx-1 border rounded-xl">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-300">
              <TableHead className="">S.no</TableHead>
              <TableHead className="">Size</TableHead>
           
              <TableHead>Status</TableHead>

              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pageination?.map((item, index) => (
              <TableRow key={item._id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{item.size}</TableCell>
           
                <TableCell>{item.status ? "Active" : "In-Active"}</TableCell>
                <TableCell>
                  <div className="flex gap-3 justify-end">
                    <FaEdit
                      className="text-green-400 text-2xl cursor-pointer"
                      onClick={() =>
                        navigate(`/variant/add-variant/${item._id}`)
                      }
                    />
                    {loadingId === item?._id ? (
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
                        className="text-red-400 text-2xl cursor-pointer"
                        onClick={() => handleDelete(item?._id)}
                      />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
           {
            variant.length > itemsPerPages && (
              <TableFooter>
              <TableRow>
                <TableCell colSpan={7} className="p-4">
                  <Pagination>
                    <PaginationContent>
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
      </div>
    </div>
  );
};

export default AllVariant;
