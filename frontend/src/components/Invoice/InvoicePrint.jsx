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
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { INVOICE_API } from "@/lib/constant";
import { useReactToPrint } from "react-to-print";
import { IoArrowBack } from "react-icons/io5";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import toast from "react-hot-toast";
import { IoLogoWhatsapp } from "react-icons/io";
import { numberToWords } from "@/lib/numberToWords";

const InvoicePrint = () => {
  const contentRef = useRef(null);
  const navigate = useNavigate();
  const { state } = useLocation();
  const id = state?.id;

  const [print, setPrint] = useState({});
  const [loading, setLoading] = useState(false);
  console.log("yahi se sara reacive karo", print);

  const handlePrint = useReactToPrint({
    contentRef: contentRef,
    documentTitle: "Invoice",
  });

  // fetch Single invoice
  const fetchSingleInvoice = async () => {
    try {
      const res = await axios.get(`${INVOICE_API}/single-invoice/${id}`,{withCredentials:true});

      const data = res?.data?.data;
      console.log("single invoice for Print 👉", data);
      setPrint(res?.data?.data);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch invoice");
    }
  };
  useEffect(() => {
    if (id) {
      fetchSingleInvoice();
    }
  }, [id]);
  // helper
  const waitForImages = async (element) => {
    const images = element.querySelectorAll("img");
    await Promise.all(
      Array.from(images).map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) return resolve();
            img.onload = img.onerror = resolve;
          })
      )
    );
  };

  // upload pdf to backend
  const uploadInvoicePdf = async () => {
    if (!contentRef.current) {
      throw new Error("Invoice DOM not ready");
    }

    setLoading(true);
    // 🔑 VERY IMPORTANT
    await waitForImages(contentRef.current);
    await new Promise((r) => setTimeout(r, 300));

    const canvas = await html2canvas(contentRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: true,

      onclone: (clonedDoc) => {
        const win = clonedDoc.defaultView;
        const all = clonedDoc.querySelectorAll("*");

        const isUnsupported = (v) =>
          typeof v === "string" &&
          (v.includes("oklch") ||
            v.includes("oklab") ||
            v.includes("lab(") ||
            v.includes("color-mix"));

        all.forEach((el) => {
          const style = win.getComputedStyle(el);

          if (isUnsupported(style.color)) {
            el.style.color = "rgb(0,0,0)";
          }

          if (isUnsupported(style.backgroundColor)) {
            el.style.backgroundColor = "rgb(255,255,255)";
          }

          if (isUnsupported(style.borderColor)) {
            el.style.borderColor = "rgb(0,0,0)";
          }

          if (isUnsupported(style.outlineColor)) {
            el.style.outlineColor = "rgb(0,0,0)";
          }
        });
      },
    });
    const imgData = canvas.toDataURL("image/jpeg", 0.7);
    // const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;

    pdf.addImage(imgData, "JPEG", 0, 0, width, height);

    const blob = pdf.output("blob");

    const formData = new FormData();
    formData.append("invoicePdf", blob, "invoice.pdf");

    const res = await axios.post(`${INVOICE_API}/upload-pdf`, formData);

    setLoading(false);
    return res.data.pdfUrl;
  };

  // handle share
  const handleWhatsAppShare = async () => {
    try {
      const pdfUrl = await uploadInvoicePdf();

      const phone = `91${print?.customerPhone}`;
      const text = `Invoice PDF:\n${pdfUrl}`;

      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(text)}`,
        "_blank"
      );
    } catch (err) {
      console.error("share", err);

      toast.error("WhatsApp share failed1");
    }
  };

  // item Quantity
  const totalQuantity = print?.items?.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );
  const totalAmount =
    print?.items?.reduce(
      (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
      0
    ) ?? 0;

  // yeha per
  const totalTaxable = print?.items?.reduce(
    (sum, item) => sum + Number(item?.tax || 0),
    0
  );

  const totalGST = print?.items?.reduce((sum, item) => {
    const tax = Number(item?.tax || 0);
    const cgst = (tax * Number(print?.cgstPercentage || 0)) / 100;
    const sgst = (tax * Number(print?.sgstPercentage || 0)) / 100;
    return sum + cgst + sgst;
  }, 0);

  const grandTotal = totalTaxable + totalGST;
  const MAX_ROWS = 10;
  const items = print?.items || [];
  const emptyRows = Math.max(MAX_ROWS - items.length, 0);

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-4">
      {/* ===== Header Bar ===== */}
      <div
        className="flex items-center justify-between
        bg-slate-100 border border-slate-300 px-4 py-3 rounded-xl"
      >
        {/* Back Button */}
        <div
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-slate-400 cursor-pointer"
        >
          <IoArrowBack className="text-2xl text-slate-700" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Button
            onClick={handlePrint}
            className="px-6 py-4 text-sm font-medium cursor-pointer "
          >
            Print
          </Button>

          <IoLogoWhatsapp
            onClick={() => {
              if (loading) return;
              handleWhatsAppShare();
            }}
            className={`text-4xl cursor-pointer transition-colors
         ${
           loading
             ? "opacity-50 text-green-400"
             : "text-green-500 hover:text-green-700"
         }`}
          />
        </div>
      </div>

      {/* print */}
      <div
        ref={contentRef}
        className="bg-white text-black p-8 rounded-xl shadow-sm"
      >
        {/* header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-start mb-2">
          {/* ===== Left: Logo + Invoice Title ===== */}
          <div className="flex items-start gap-3">
            <img
              src={print?.companyLogo?.url || ""}
              alt="logo"
              className="h-14 w-14 sm:h-18 sm:w-22 object-cover rounded-xl"
            />

            <div className="flex flex-col">
              <h1 className="text-base sm:text-xl font-bold">
                # {print?.invoiceTitle}
              </h1>
            </div>
          </div>

          {/* ===== Right: Company Details ===== */}
          <div className="flex flex-col gap-1 text-sm sm:text-base">
            <p className="font-semibold text-base sm:text-xl">
              {print?.companyName || "CLR Trading Co.."}
            </p>

            <p className="leading-snug max-w-md">
              <span className="font-medium">Address:</span>{" "}
              {print?.companyAddress ||
                "New Ashok Nagar Road East Delhi - 11096"}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-5">
              <h1>PH: {print?.companyPhone || "9876543210"}</h1>

              <p className="font-semibold">
                GST NO: {print?.gstIn || "OD7349RL578"}
              </p>
            </div>
          </div>
        </div>

        {/* border  */}
        <div className="flex flex-col gap-2">
          <hr className="border-2 border-gray-400 mb-0" />

          <h1 className="text-center text-lg sm:text-xl font-extrabold tracking-wide py-1 mt-0 mb-3">
            BILL OF SUPPLY
          </h1>

          <hr className="border-2 border-gray-400" />
        </div>

        {/* customer Details */}
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between mb-2">
          {/* ===== Left: Customer Info ===== */}
          <div className="flex flex-col gap-1 text-sm sm:text-base">
            <p>
              <span className="font-semibold sm:text-lg">Customer:</span>{" "}
              {print?.name}
            </p>

            <p>
              <span className="font-semibold sm:text-lg">Address:</span>{" "}
              {print?.customerAddress || "Delhi"}
            </p>

            <p>
              <span className="font-semibold sm:text-lg">Mobile:</span>{" "}
              {print?.customerPhone || "9955098723"}
            </p>
          </div>

          {/* ===== Right: Invoice Meta ===== */}
          <div className="flex flex-col gap-1 text-sm sm:text-base sm:items-end">
            <p>
              <span className="font-semibold sm:text-lg">Date:</span>{" "}
              {new Date(print?.createdAt).toLocaleDateString("en-GB")}{" "}
              <span className="text-sm sm:text-base">
                {new Date(print?.createdAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </p>

            <p>
              <span className="font-semibold sm:text-lg">Invoice No:</span>{" "}
              {print?.invoiceNumber || "AZQ-1527ZRQ"}
            </p>

            <p>
              <span className="font-semibold sm:text-lg">Place of Supply:</span>{" "}
              {print?.placeSupply || "07 Delhi"}
            </p>
          </div>
        </div>

        {/* table   */}
        <div>
          <Table className="border">
            <TableHeader>
              <TableRow>
                <TableHead className="border-r text-center">Sr</TableHead>
                <TableHead className="border-r text-center">
                  Particulars
                </TableHead>
                <TableHead className="border-r text-center">HSN/SKU</TableHead>
                <TableHead className="text-center border-r ">Qty</TableHead>
                {/* <TableHead className="text-center">UOM</TableHead> */}
                <TableHead className=" border-r text-center">Rate</TableHead>
                <TableHead className="text-center border-r">Disc%</TableHead>
                <TableHead className="text-center border-r">
                  Taxable Val
                </TableHead>
                <TableHead className="text-center border-r">GST Rate</TableHead>
                <TableHead className="text-center border-r">Net</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {/* ACTUAL ITEMS */}
              {items.map((item, index) => (
                <TableRow
                  key={index}
                  className="[&_td]:border-b-0 border-none gap-0"
                  style={{ height: "20px" }} // 👈 row height control (PDF-safe)
                >
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {index + 1}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center font-medium">
                    {item.description}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {item.hsnCode}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {item.unitPrice}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {item.discount}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {item.tax}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {(
                      (Number(item.tax || 0) *
                        Number(print?.cgstPercentage || 0)) /
                        100 +
                      (Number(item.tax || 0) *
                        Number(print?.sgstPercentage || 0)) /
                        100
                    ).toFixed(2)}
                  </TableCell>
                  <TableCell className="border-r p-0 px-1 py-0 text-center">
                    {(
                      Number(item.tax || 0) +
                      (Number(item.tax || 0) *
                        Number(print?.cgstPercentage || 0)) /
                        100 +
                      (Number(item.tax || 0) *
                        Number(print?.sgstPercentage || 0)) /
                        100
                    ).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}

              {/* EMPTY ROWS (SPACE FILLER) */}
              {Array.from({ length: emptyRows }).map((_, idx) => (
                <TableRow
                  key={`empty-${idx}`}
                  className="[&_td]:border-b-0 border-none"
                  style={{ height: "28px" }}
                >
                  {Array.from({ length: 9 }).map((__, i) => (
                    <TableCell key={i} className="border-r">
                      &nbsp;
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>

            <TableFooter className="mt-5">
              <TableRow>
                <TableCell className="border-r"></TableCell>
                <TableCell colSpan={1} className="font-semibold border-r">
                  Total Qty:
                </TableCell>
                <TableCell colSpan={2} className="border-2 text-right pr-5">
                  {totalQuantity}
                </TableCell>
                <TableCell className="border-r"></TableCell>
                <TableCell className="border-r"></TableCell>
                <TableCell colSpan={1} className="text-right border-r">
                  {totalTaxable}
                </TableCell>
                <TableCell className="border-r"></TableCell>

                <TableCell
                  colSpan={1}
                  className="text-right font-semibold border-r"
                >
                  {grandTotal.toFixed(2)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>

        {/* gst section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* ===== GST SECTION ===== */}
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              GST COLLECTION RS: {numberToWords(totalGST)}
            </p>

            <Table className="border border-gray-300 text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead className="border-r text-center">
                    Taxable Value
                  </TableHead>
                  <TableHead className="text-center">GST</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                <TableRow>
                  <TableCell className="border-r text-center font-medium">
                    {totalTaxable}
                  </TableCell>
                  <TableCell className="text-center">{totalGST}</TableCell>
                </TableRow>
              </TableBody>
            </Table>

            <div className="border rounded-md p-2 text-sm">
              {print?.term ||
                `Revised GST allowed at billing time only. Company regulations apply.`}
            </div>
          </div>

          {/* ===== BANK DETAILS ===== */}
          <div className="flex flex-col gap-1 px-0 md:px-4 md:border-x-2">
            <h1 className="text-base font-semibold mb-1">Our Bank Details:</h1>

            <p className="text-sm">
              <span className="font-medium">Bank Name:</span> {print?.bankName}
            </p>

            <p className="text-sm">
              <span className="font-medium">Branch Name:</span>{" "}
              {print?.branchName}
            </p>

            <p className="text-sm">
              <span className="font-medium">Account No:</span>{" "}
              {print?.accountNumber}
            </p>

            <p className="text-sm">
              <span className="font-medium">IFSC Code:</span> {print?.ifscCode}
            </p>

            <p className="text-sm">
              <span className="font-medium">A/c Type:</span>{" "}
              {print?.accountType}
            </p>
          </div>

          {/* ===== AMOUNT SUMMARY ===== */}
          <div className="flex flex-col gap-1 text-sm">
            {[
              ["Amount Before GST", `₹ ${totalTaxable}`],
              ["Add SGST", `${print?.sgstPercentage || 0}%`],
              ["Add CGST", `${print?.cgstPercentage || 0}%`],
              [
                "Round Off",
                (
                  (Number(totalTaxable || 0) *
                    Number(print?.sgstPercentage || 0)) /
                    100 +
                  (Number(totalTaxable || 0) *
                    Number(print?.cgstPercentage || 0)) /
                    100
                ).toFixed(2),
              ],
            ].map(([label, value], i) => (
              <div key={i} className="flex justify-between px-1">
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}

            {/* ===== NET AMOUNT ===== */}
            <div className="flex justify-between items-end border-2 rounded-xl px-3 py-2 mt-2">
              <span className="text-base font-semibold">Net Amount:</span>

              <span className="text-base font-semibold">
                {(
                  Number(totalTaxable || 0) +
                  (Number(totalTaxable || 0) *
                    Number(print?.sgstPercentage || 0)) /
                    100 +
                  (Number(totalTaxable || 0) *
                    Number(print?.cgstPercentage || 0)) /
                    100
                ).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* footer */}
        <div className="flex flex-col gap-3">
          {/* ===== Settlement Row ===== */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-2">
            {/* Left */}
            <p className="text-sm sm:text-base">
              <span className="font-semibold sm:text-lg">Settlement:</span>{" "}
              {print?.accountType}: {totalTaxable}.00
            </p>

            {/* Right */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <p className="text-sm sm:text-base">
                <span className="font-semibold">MRP VAL:</span> {totalAmount}.00
              </p>

              <p className="text-sm sm:text-base">
                <span className="font-semibold">DISC AMT:</span> {totalTaxable}
                .00
              </p>
            </div>
          </div>

          {/* ===== Total in Words ===== */}
          <div className="border-2 rounded-xl px-3 py-2">
            <p className="text-sm sm:text-base mb-2">
              <span className="font-semibold sm:text-lg">Total:</span>{" "}
              {print?.amountWord}
            </p>
          </div>

          {/* ===== Company Name ===== */}
          <div className="flex justify-center sm:justify-end">
            <p className="font-semibold text-sm sm:text-base">
              {print?.companyName || "CLR Trading Co.."}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center sm:items-end mt-3 text-sm sm:text-base">
          {print?.signature?.url && (
            <img
              src={print.signature.url}
              alt="signature"
              className="
      h-12 w-24
      sm:h-16 sm:w-28
      object-contain
      rounded-lg
      border
    "
            />
          )}

          <h1 className="mt-1 font-medium">Auth Sign</h1>
        </div>

        <div className="border-t-2 pt-2 mt-2">
          <p className="text-center text-sm sm:text-base font-medium tracking-wide">
            Retail Invoice / Cash Memo
          </p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePrint;
