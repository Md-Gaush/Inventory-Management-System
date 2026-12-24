import { FiFilter } from "react-icons/fi";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { RiFileExcel2Line } from "react-icons/ri";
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
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { PRODUCT_API } from "@/lib/constant";
import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import useFetchProducts from "@/hook/useFetchProducts";
import { useDispatch, useSelector } from "react-redux";
import { removeProduct } from "@/redux/productsSlice";

const Inventory = () => {
  const dispatch = useDispatch();
  const { loading } = useFetchProducts();
  const { products } = useSelector((store) => store.products);
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);
  const itemsPerPages = 10;

  const filterProducts = products.filter((product) => {
    const term = searchTerm.toLowerCase();
    return (
      product.productname.toLowerCase().includes(term) ||
      product?.category?.name.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filterProducts?.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pagination = filterProducts.slice(
    startIndex,
    startIndex + itemsPerPages
  );

  // delete product
  const deleteProduct = async (id) => {
    try {
      setDeletingId(id);
      const res = await axios.delete(`${PRODUCT_API}/delete/${id}`,{withCredentials:true});

      toast.success(res.data?.message || "Product deleted");
      dispatch(removeProduct(id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="w-full flex flex-col space-y-5 bg-white min-h-screen p-5">
      <div className="flex items-center justify-between ">
        <div className="flex flex-col space-y-0.5">
          <h1 className="text-xl sm:text-3xl">Inventory</h1>
          <p className="text-sm sm:text-xl">Manage your product inventory</p>
        </div>
        <Button
          className="p-5 cursor-pointer"
          onClick={() => navigate("add-products")}
        >
          Add Product
        </Button>
      </div>

      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between  ">
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search Here..."
          className="p-5 w-fit"
        />
        <div className="flex gap-2 items-center justify-center">
          {/* <Button
            className="p-6 cursor-pointer text-xl hover:bg-black hover:text-white"
            variant="outline"
          >
            <FiFilter />
            <span>Filter</span>{" "}
          </Button> */}
          {/* <Button
            className="p-6 cursor-pointer text-xl hover:bg-black hover:text-white"
            variant="outline"
          >
            <RiFileExcel2Line className="" />
            <span>Excel</span>
          </Button>
          <Button
            className="p-6 cursor-pointer text-xl hover:bg-black hover:text-white"
            variant="outline"
          >
            Pdf
          </Button> */}
        </div>
      </div>

      <div className="mx-1 border rounded-xl">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-300">
              <TableHead className="">Image</TableHead>
              <TableHead className="">Name</TableHead>
              <TableHead>Sku</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Sale</TableHead>
              <TableHead>Stock</TableHead>

              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pagination.length > 0 &&
              pagination?.map((product, index) => (
                <TableRow key={product?._id}>
                  <TableCell className="h-12 ">
                    {product?.productImage?.url ? (
                      <img
                        src={product?.productImage?.url}
                        alt="Category"
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="text-gray-400 text-sm ">No Image</span>
                    )}
                  </TableCell>

                  <TableCell>{product?.productname}</TableCell>
                  <TableCell>{product?.sku}</TableCell>
                  <TableCell className="capitalize">
                    {product?.category?.name}
                  </TableCell>

                  <TableCell>₹{product?.price}</TableCell>
                  <TableCell>₹{product?.sale}</TableCell>

                  <TableCell>{product?.stock}</TableCell>

                  <TableCell className="">
                    <div className="flex gap-3 items-start justify-end">
                      <FaEdit
                        className="text-green-400 text-2xl cursor-pointer"
                        onClick={() => navigate(`add-products/${product?._id}`)}
                      />
                      {deletingId === product?._id ? (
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
                          onClick={() => deleteProduct(product?._id)}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>

          {
            products.length > itemsPerPages && ( <TableFooter>
              <TableRow>
                <TableCell colSpan={12} className="p-4">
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
                        <PaginationItem>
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
            </TableFooter>)
          }
         

        </Table>
      </div>
    </div>
  );
};

export default Inventory;
