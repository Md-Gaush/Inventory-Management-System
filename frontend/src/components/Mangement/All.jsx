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
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { EMPLOYEE_API, USER_API } from "@/lib/constant";
import { useNavigate } from "react-router-dom";

const All = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [userId, setUserId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPages = 10;

  const filterUsers = users?.filter((user) => {
    const term = searchTerm.toLowerCase();
    return user?.name.toLowerCase().includes(term);
  });

  const totalPages = Math.ceil(filterUsers?.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pagination = filterUsers.slice(startIndex, startIndex + itemsPerPages);

  // fetch-All-User
  const fetchAllUser = async () => {
    try {
      const res = await axios.get(`${EMPLOYEE_API}/getAllEmployee`,{withCredentials:true});

      setUsers(res?.data?.data);
    
    } catch (error) {
      toast.error(error.response?.data?.message || "Error Fetching All Employee");
    }
  };

  // Delete-User
  const deleteUser = async (id) => {
    try {
      setUserId(id);
      const res = await axios.delete(`${EMPLOYEE_API}/delete/${id}`,{withCredentials:true});
      toast.success(res?.data?.message);
      fetchAllUser();
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message);
    } finally {
      setUserId(null);
    }
  };

  useEffect(() => {
    fetchAllUser();
  }, []);

   console.log("employee",users)

  return (
    <div className="w-full flex flex-col space-y-5 bg-white p-5 min-h-screen">
      <div className="flex items-center justify-between ">
        <div className="flex flex-col space-y-0.5">
          <h1 className="text-xl sm:text-3xl">User</h1>
          <p className="text-sm sm:text-xl">Manage your Users</p>
        </div>
        <Button
          className="p-6 cursor-pointer"
          onClick={() => navigate("/management/add")}
        >
          Add User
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
              <TableHead className="">NAME</TableHead>
              <TableHead className="">EMAIL</TableHead>
              <TableHead>PHONE</TableHead>
              {/* <TableHead>STATUS</TableHead> */}
              <TableHead>CREATED</TableHead>
              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {pagination?.map((user, index) => (
              <TableRow key={user._id}>
                <TableCell className="capitalize">{index + 1}</TableCell>
                <TableCell>{user?.name}</TableCell>

                <TableCell>{user.email}</TableCell>
                <TableCell>{user.phone}</TableCell>
                {/* <TableCell>{user. role} </TableCell> */}
                <TableCell>{user.createdAt.split("T")[0]} </TableCell>

                <TableCell className="">
                  <div className="flex gap-3 items-start justify-end">
                    <FaEdit
                      className="text-green-400 text-2xl cursor-pointer"
                      onClick={() => navigate(`/management/add/${user._id}`)}
                    />
                    {userId === user._id ? (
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
                        onClick={() => deleteUser(user._id)}
                      />
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>

          {
            users?.length > itemsPerPages && (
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

export default All;
