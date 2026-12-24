import React, { useEffect, useState } from "react";
import { Card, CardAction, CardContent, CardHeader } from "../ui/card";
import { Input } from "../ui/input";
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
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { FaCopy } from "react-icons/fa";
import { LiaEyeSolid } from "react-icons/lia";
import { BsWhatsapp } from "react-icons/bs";
import toast from "react-hot-toast";
import axios from "axios";
import { BILLINVOICE_API, INVOICE_API, NEWBILL_API } from "@/lib/constant";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

const AllNewBill = () => {

  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [billId, setBillId] = useState(null);
  const itemsPerPages = 10;

  //filter Search
  const filterInvoices = invoices?.filter((invoice) => {
    const term = searchTerm.toLowerCase();
    return invoice?.invoiceNumber?.toLowerCase().includes(term);
  });

  const totalPages = Math.ceil(filterInvoices.length / itemsPerPages);
  const startIndex = (currentPage - 1) * itemsPerPages;
  
  const pagination = filterInvoices.slice(
    startIndex,
    startIndex + itemsPerPages
  );

  const fetchInvoices = async () => {
    try {
      const res = await axios.get(`${NEWBILL_API}/all-invoice`,{withCredentials:true});

      setInvoices(res?.data?.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Fetching Invoices Error");
    }
  };

  const deleteInvoice = async (id) => {
    try {
      setBillId(id);
      const res = await axios.delete(`${NEWBILL_API}/delete/${id}`,{withCredentials:true});
      toast.success(res?.data?.message);
      fetchInvoices();
    } catch (error) {
      console.log("error",error)
      toast.error(error?.response?.data?.message);
    } finally {
      setBillId(null);
    }
  };

  // copy invoice
  const copyInvoice = async (id) => {
    try {
      const res = await axios.post(
        `${NEWBILL_API}/copy/${id}`,{},{ withCredentials: true }
      );
      toast.success(res?.data?.message || "BillInvoice copied");
      fetchInvoices();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Copy failed");
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  console.log("all invoice1 section se hu");
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between bg-blue-200 p-7 rounded-xl">
        <div className="text-2xl font-semibold">BILL INVOICE</div>
        <Button className="p-6 cursor-pointer" onClick={() => navigate("add")}>
          ADD LIST
        </Button>
      </div>

      <Card>
        <CardHeader>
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
          
          <Table>
       
            <TableHeader>
              <TableRow>
                <TableHead className="">S.no</TableHead>
                <TableHead>Company Name</TableHead>
                <TableHead>Billed To</TableHead>
                <TableHead>Invoice Number</TableHead>
                <TableHead>Phone No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination?.map((invoice, index) => (
                <TableRow key={invoice._id}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>{invoice?.companyName || "_"}</TableCell>
                  <TableCell>{invoice?.billed || "_"}</TableCell>
                  <TableCell>{invoice?.invoiceNumber}</TableCell>
                  <TableCell>{invoice?.customerPhone}</TableCell>
                  <TableCell>{invoice?.createdAt?.split("T")[0]}</TableCell>
                  <TableCell className="">
                    <div className="flex gap-2.5 items-start justify-end">
                      <FaEdit
                        onClick={() => navigate(`add/${invoice?._id}`)}
                        className="text-green-400 text-2xl cursor-pointer"
                      />
                      <FaCopy
                        onClick={() => copyInvoice(invoice?._id)}
                        className="text-blue-400 text-2xl cursor-pointer "
                      />
                      <LiaEyeSolid
                        onClick={() =>
                          navigate("print", { state: { id: invoice?._id } })
                        }
                        className="text-indigo-400 text-3xl cursor-pointer "
                      />
                      {billId === invoice?._id ? (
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
                          onClick={() => deleteInvoice(invoice?._id)}
                          className="text-red-400 text-2xl cursor-pointer"
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>

    {
       invoices.length > itemsPerPages && (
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

        </CardContent>
      </Card>
    </div>
  );
};

export default AllNewBill;
