


import { ADMIN_API } from "@/lib/constant";
import { logout } from "@/redux/isAuthSlice";
import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

import { Button } from "@/components/ui/button";
import { FaRegEdit, FaRegEye, FaEyeSlash } from "react-icons/fa";
import { AiTwotoneDelete } from "react-icons/ai";
import { Input } from "@/components/ui/input";


const AllAdmin = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [admins, setAdmins] = useState([]);
  const [visiblePassword, setVisiblePassword] = useState(null); 
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPages = 10;

  console.log("admins",admins)

  const fetchAllAdmin = async () => {
    try {
      console.log("all admin dekho - hello")
      const res = await axios.get(`${ADMIN_API}/all`, {
        withCredentials: true,
      });
      setAdmins(res?.data?.data || []);
     console.log("all admin dekho",res.data)
    } catch (error) {
      console.log("error fetch all admin",error.message)
      toast.error(error.response?.data?.message || "Failed to fetch admins");
    }
  };

  const loggout = async () => {
    try {
      const res = await axios.get(`${ADMIN_API}/logout`, {
        withCredentials: true,
      });
      dispatch(logout());
      localStorage.removeItem("user");
      toast.success(res?.data?.message || "Logged out successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    }
  };

  const deleteAdmin = async(id)=>{
    try {
      const res = await axios.delete(`${ADMIN_API}/delete/${id}`,{withCredentials:true})
      toast.success(res?.data?.message)
      fetchAllAdmin()
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete admins");
    }
  }

  const filterAdmin = admins.filter((admin) => {
    const term = searchTerm.toLowerCase();
    return (
      admin.name?.toLowerCase().includes(term) ||
      admin.email?.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filterAdmin.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  const pagination = filterAdmin.slice(
    startIndex,
    startIndex + itemsPerPages
  );

  useEffect(() => {
    fetchAllAdmin();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">All Admins</h2>

        <button
          onClick={loggout}
          className="mt-3 md:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          LogOut
        </button>
      </div>

      {/* Table */}
      <Card className="shadow-xl rounded-xl">
        <CardHeader>
          <CardTitle>Admin Details</CardTitle>
          <CardDescription>
            All Administrator and Admin accounts
          </CardDescription>
          <Input
          placeholder="Search Here..."
          className="px-8 py-5 w-fit mt-1"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
          <CardAction>
            <Button onClick={() => navigate("add")}>Add More</Button>
          </CardAction>
        </CardHeader>

        <CardContent>
          <Table>
          

            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Password</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {admins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500">
                    No Admin Found
                  </TableCell>
                </TableRow>
              ) : (
                pagination.map((admin) => (
                  <TableRow
                    key={admin._id}
                    className="hover:bg-gray-50 transition"
                  >
                    <TableCell className="font-medium">{admin.name}</TableCell>

                    <TableCell>{admin.email}</TableCell>

                    {/* Password */}
                    <TableCell>
                      <div className="flex items-center gap-2 font-mono">
                        {visiblePassword === admin._id
                          ? admin.plainPassword
                          : "••••••••"}

                        {visiblePassword === admin._id ? (
                          <FaEyeSlash
                            onClick={() => setVisiblePassword(null)}
                            className="cursor-pointer text-gray-500 hover:text-red-500"
                            title="Hide Password"
                          />
                        ) : (
                          <FaRegEye
                            onClick={() => setVisiblePassword(admin._id)}
                            className="cursor-pointer text-gray-500 hover:text-blue-500"
                            title="Show Password"
                          />
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700">
                        {admin.role}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          admin.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {admin.status || "active"}
                      </span>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-3"> 

                        <FaRegEdit 
                        onClick={()=>navigate(`add/${admin?._id}`)}
                        className="cursor-pointer text-gray-600 hover:text-green-600 text-2xl" />

                        <AiTwotoneDelete
                        onClick={()=>deleteAdmin(admin?._id)}
                        className="cursor-pointer text-gray-600 hover:text-red-600 text-2xl" />

                        <FaRegEye className="cursor-pointer text-gray-600 hover:text-indigo-600 text-2xl"/>

                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>

        <CardFooter className="flex justify-center">
  {admins?.length > itemsPerPages && (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() =>
              setCurrentPage((prev) => Math.max(prev - 1, 1))
            }
          />
        </PaginationItem>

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
  )}
</CardFooter>
      </Card>
    </div>
  );
};

export default AllAdmin;
