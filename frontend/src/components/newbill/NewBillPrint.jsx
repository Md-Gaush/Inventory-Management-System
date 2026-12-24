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
  import { BILLINVOICE_API, INVOICE_API, NEWBILL_API } from "@/lib/constant";
  import { useReactToPrint } from "react-to-print";
  import { IoArrowBack } from "react-icons/io5";
  
  import html2canvas from "html2canvas";
  import jsPDF from "jspdf";
  import toast from "react-hot-toast";
  import { IoLogoWhatsapp } from "react-icons/io";
  import { numberToWords } from "@/lib/numberToWords";
  
  const NewBillPrint = () => {
    const contentRef = useRef(null);
    const navigate = useNavigate();
    const { state } = useLocation();
    const id = state?.id;
    console.log("dekho billId", id);
  
    const [print, setPrint] = useState({});
    const [loading, setLoading] = useState(false);
  
    console.log("print", print);
  
    const handlePrint = useReactToPrint({
      contentRef: contentRef,
      documentTitle: "Invoice",
    });
  
    // fetch Single invoice
    const fetchSingleInvoice = async () => {
      try {
        const res = await axios.get(`${NEWBILL_API}/single-invoice/${id}`,{withCredentials:true});
  
        const data = res?.data?.data;
        console.log("single invoice for Print 👉", data);
        setPrint(res?.data?.data);
      } catch (error) {
        console.log(error);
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
  
        const phone = `91${print?.customerPhone}`; // country code without +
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
  
    const MAX_ROWS = 8;
    const items = print?.items || [];
    const emptyRows = Math.max(MAX_ROWS - items.length, 0);
  
    
  
    return (
      <div className="max-w-5xl mx-auto flex flex-col gap-4">
        {/* ===== Header Bar ===== */}
        <div
          className="flex items-center justify-between
      bg-slate-100 border border-slate-300
      px-4 py-3 rounded-xl
    "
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
            <hr className="border-2 border-gray-400" />
  
            <h1 className="text-center text-lg sm:text-xl font-extrabold tracking-wide py-1 mb-3 mt-0">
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
                {print?.billed}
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
          <div className="mb-1">
            <Table className="border">
              <TableHeader>
                <TableRow>
                  <TableHead className="border-r text-center ">Sr</TableHead>
                  <TableHead className="border-r text-center">
                    Particulars
                  </TableHead>
                  <TableHead className="border-r text-center">HSN/SKU</TableHead>
                  <TableHead className="text-center border-r">Qty</TableHead>
                  {/* <TableHead className="text-center">UOM</TableHead> */}
                  <TableHead className="text-centert border-r">Rate</TableHead>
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {/* GST */}
            <div className="flex flex-col w-full">
              <p className="p-1 text-sm mb-1">
                GST COLLECTION RS: {numberToWords(totalGST)}
              </p>
  
              <Table className="border border-gray-300 w-full text-sm">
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
                    <TableCell className="border-r font-medium text-center">
                      {totalTaxable}
                    </TableCell>
                    <TableCell className="text-center">{totalGST}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
  
              <div className="border w-full mt-2 p-2 text-xs sm:text-sm">
                <p className="mb-3 mt-0">
                {print?.term || `Revised Gst Allow To fill At Time Only...`}
                </p>
              </div>
            </div>
  
            {/* Payment Method */}
            <div className="flex flex-col w-full space-y-2 md:mx-0">
              <h1 className="text-lg md:text-xl font-semibold">
                Our Payment Method:
              </h1>
  
              <p className="text-sm md:text-base">
                <span className="font-medium">Payment:</span>{" "}
                {print?.payment === "cod"
                  ? "Cash On Delivery"
                  : print?.payment || "-"}
              </p>
            </div>
  
            {/* Details */}
            <div className="flex flex-col w-full border-l-0 md:border-l-4 md:pl-4 space-y-2">
              <div className="flex justify-between text-sm md:text-base ">
                <span>Amount Before Gst:</span>
                <span>₹ {totalTaxable}</span>
              </div>
  
              <div className="flex justify-between text-sm md:text-base">
                <span>Add Sgst:</span>
                <span>{print?.sgstPercentage || 0} %</span>
              </div>
  
              <div className="flex justify-between text-sm md:text-base">
                <span>Add Cgst:</span>
                <span>{print?.cgstPercentage || 0} %</span>
              </div>
  
              <div className="flex justify-between text-sm md:text-base">
                <span>Round Off</span>
                <span>
                  {(
                    (Number(totalTaxable || 0) *
                      Number(print?.sgstPercentage || 0)) /
                      100 +
                    (Number(totalTaxable || 0) *
                      Number(print?.cgstPercentage || 0)) /
                      100
                  ).toFixed(2)}
                </span>
              </div>
  
              <div className="flex justify-between border-2 rounded-xl mt-0 px-3 py-2 mb-1">
                <span className="text-lg font-semibold mt-0 mb-4">Net Amount :</span>
                <span className="text-lg font-semibold mt-0 mb-4">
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
          <div className="flex flex-col space-y-2 w-full">
            {/* Settlement Row */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <p className="text-sm md:text-base">
                <span className="text-lg md:text-xl font-semibold">
                  Settlement:
                </span>{" "}
                {print?.accountType}: {totalTaxable}.00
              </p>
  
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm md:text-base">
                <p>
                  <span className="font-semibold">MRP VAL:</span> {totalAmount}.00
                </p>
  
                <p>
                  <span className="font-semibold">DISC AMT:</span> {totalTaxable}
                  .00
                </p>
              </div>
            </div>
  
            {/* Total Box */}
            <div className="border rounded-xl p-2">
              <p className="text-sm md:text-base mt-0 mb-3">
                <span className="text-lg font-semibold">Total:</span>{" "}
                {print?.amountWord}
              </p>
            </div>
  
            {/* Company Name */}
            <div className="flex justify-end">
              <p className="font-semibold text-sm md:text-base">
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
  
          <div className="border-t-2 pt-1 mt-2">
            <p className="text-center text-xs sm:text-sm md:text-base tracking-wide">
              Retail Invoice / Cash Memo
            </p>
          </div>
        </div>
      </div>
    );
  };
  
  export default NewBillPrint;
  