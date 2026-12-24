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

import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import axios from "axios";
import { CATEGORY_API } from "@/lib/constant";
import { useDispatch, useSelector } from "react-redux";
import { removeCategory, setCategories } from "@/redux/categorySlice";
import useFetchCategory from "@/hook/useFetchCategory";

const AllCategory = () => {
  const { fetchCategory } = useFetchCategory();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [catId, setCatId] = useState(null);
  const itemsPerPages = 10;

  const { categories } = useSelector((store) => store.categories);
 

  const filterCategory = categories.filter((category) => {
    const term = searchTerm.toLowerCase();
    return (
      category.name?.toLowerCase().includes(term) ||
      category.parentCategory?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filterCategory.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pagination = filterCategory.slice(
    startIndex,
    startIndex + itemsPerPages
  );


  // delete Category
  const deleteCategory = async (id) => {
    try {
      setCatId(id);
      const res = await axios.delete(`${CATEGORY_API}/category_delete/${id}`,{withCredentials:true});
      toast.success(res?.data?.message);
      dispatch(removeCategory(id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setCatId(null);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="w-full flex flex-col space-y-5 bg-white p-5 min-h-screen">
      <div className="flex items-center justify-between ">
        <div className="flex flex-col space-y-0.5">
          <h1 className="text-xl sm:text-3xl">Category</h1>
          <p className="text-sm sm:text-xl">Manage your inventory Category</p>
        </div>
        <Button
          className="p-5 cursor-pointer"
          onClick={() => navigate("/category/add-category")}
        >
          Add Category
        </Button>
      </div>

      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between  ">
        <Input
          placeholder="Search Here..."
          className="p-5 w-fit"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="mx-1 border rounded-xl">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-300">
              <TableHead className="">S.no</TableHead>
              <TableHead className="">Image</TableHead>
              <TableHead className="">Parent Category</TableHead>
              <TableHead>Category Name</TableHead>
              <TableHead>Status</TableHead>

              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pagination.map((category, index) => (
              <TableRow key={category._id}>
                <TableCell className="capitalize">{index + 1}</TableCell>
                <TableCell>
                  {category?.categoryImage?.url ? (
                    <img
                      src={category.categoryImage.url}
                      alt="Category"
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="text-gray-400 text-sm">No Image</span>
                  )}
                </TableCell>

                <TableCell>{category.parentCategory}</TableCell>
                <TableCell>{category.name}</TableCell>
                <TableCell>
                  {category.status ? "Active" : "In-Active"}
                </TableCell>
                <TableCell className="">
                  <div className="flex gap-3 items-start justify-end">
                    <FaEdit
                      className="text-green-400 text-2xl cursor-pointer"
                      onClick={() =>
                        navigate(`/category/add-category/${category._id}`)
                      }
                    />
                    {catId === category._id ? (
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
                          d="M4 12a8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                    ) : (
                      <MdDeleteForever
                        className="text-red-400 text-2xl cursor-pointer"
                        onClick={() => deleteCategory(category._id)}
                      />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
           
           {
          categories?.length > itemsPerPages &&  (
              <TableFooter>
              <TableRow>
                <TableCell colSpan={7} className="p-4">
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
      </div>
    </div>
  );
};

export default AllCategory;
