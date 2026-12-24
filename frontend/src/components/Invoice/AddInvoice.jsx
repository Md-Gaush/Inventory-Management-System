import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import ItemsSection from "./ItemsSection";
import toast from "react-hot-toast";
import axios from "axios";
import { INVOICE_API } from "@/lib/constant";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeftLong } from "react-icons/fa6";
import { numberToWords } from "@/lib/numberToWords";

const AddInvoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const [invoice, setInvoice] = useState({
    invoiceNumber: "",
    companyLogo: null,
    signature:null,
    invoiceTitle: "",
    companyName: "",
    companyAddress: "",
    gstIn: "",
    companyPhone: "",
    webName: "",
    email: "",
    date: "",
    billed: "",
    customerAddress: "",
    customerPhone: "",
    gst: "",
    placeSupply: "",
    bankName: "",
    name: "",
    branchName: "",
    accountNumber: "",
    ifscCode: "",
    accountType: "",
    items: [
      {
        categoryId: null,
        productId: null,
        hsnCode: "",
        description: "",
        quantity: "",
        unitPrice: "",
        amount: "",
        discount:0,
        tax:0,
        taxAmount:0
      },
    ],
    cgstPercentage: "",
    cgstPrice: "",
    sgstPercentage: "",
    sgstPrice: "",
    amountWord: "",
    term: "",
    taxAmount:0,
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [signPreview, setSignPreview] = useState(null);

  // create and update
  const handleInvoiceSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const formData = new FormData();

      // 🔁 normal fields
      Object.keys(invoice).forEach((key) => {
        if (key === "items") {
          formData.append("items", JSON.stringify(invoice.items));
        } 
        else if (key === "companyLogo" && invoice.companyLogo) {
          formData.append("companyLogo", invoice.companyLogo);
        } 
        else if (key === "signature" && invoice.signature) {
          formData.append("signature", invoice.signature);
        } 
        else {
          formData.append(key, invoice[key]);
        }
      });

      const res = id
        ? await axios.patch(`${INVOICE_API}/update/${id}`, formData,{withCredentials:true})
        : await axios.post(`${INVOICE_API}/create`, formData,{withCredentials:true});
      toast.success(res?.data?.message);
      navigate(-1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Invoice Not Created...");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    const { name, value, files, type } = e.target;

    if (type === "file") {
      const file = files[0];

      setInvoice((prev) => ({
        ...prev,
        [name]: file,
      }));

      // preview set based on input name
    const previewUrl = URL.createObjectURL(file);

    if (name === "companyLogo") {
      setLogoPreview(previewUrl);
    }

    if (name === "signature") {
      setSignPreview(previewUrl);
    }
    } else {
      setInvoice((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const fetchSingleInvoice = async () => {
    try {
      const res = await axios.get(`${INVOICE_API}/single-invoice/${id}`,{withCredentials:true});

      const data = res?.data?.data;
      console.log("single invoice 👉", data);
      if (data?.companyLogo?.url) {
        setLogoPreview(data.companyLogo.url);
      }
      if (data?.signature?.url) {
        setSignPreview(data.signature.url);
      }

      setInvoice({
        invoiceNumber: data?.invoiceNumber || "",
        companyLogo: data?.companyLogo || "",
        signature: data?.signature || "",
        invoiceTitle: data?.invoiceTitle || "",
        companyName: data?.companyName || "",
        companyAddress: data?.companyAddress || "",
        gstIn: data?.gstIn || "",
        companyPhone: data?.companyPhone || "",
        webName: data?.webName || "",
        email: data?.email || "",
        date: data?.date ? data.date.split("T")[0] : "",
        billed: data?.billed || "",
        customerAddress: data?.customerAddress || "",
        customerPhone: data?.customerPhone || "",
        gst: data?.gst || "",
        placeSupply: data?.placeSupply || "",
        bankName: data?.bankName || "",
        name: data?.name || "",
        branchName: data?.branchName || "",
        accountNumber: data?.accountNumber || "",
        ifscCode: data?.ifscCode || "",
        accountType: data?.accountType || "",

        // ✅ ITEMS (very important)
        items:
          data?.items?.length > 0
            ? data.items
            : [
                {
                  hsnCode: "",
                  description: "",
                  quantity: "",
                  unitPrice: "",
                  amount: "",
                },
              ],

        cgstPercentage: data?.cgstPercentage || "",
        cgstPrice: data?.cgstPrice || "",
        sgstPercentage: data?.sgstPercentage || "",
        sgstPrice: data?.sgstPrice || "",
        amountWord: data?.amountWord || "",
        term: data?.term || "",
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch invoice");
    }
  };

  useEffect(() => {
    if (id) {
      fetchSingleInvoice();
    }
  }, [id]);

  

  useEffect(() => {
    const totalAmountTax = invoice.items.reduce(
      (sum, item) => sum + Number(item.tax || 0),
      0
    );
    const cgstPrice = (totalAmountTax * Number(invoice.cgstPercentage || 0)) / 100;
    const sgstPrice = (totalAmountTax * Number(invoice.sgstPercentage || 0)) / 100;
  
    const amountWord = numberToWords(totalAmountTax + cgstPrice + sgstPrice);

    setInvoice((prev) => ({
      ...prev,

      cgstPrice,
      sgstPrice,
      amountWord,
    }));
  }, [invoice.items, invoice.cgstPercentage, invoice.sgstPercentage]);

  return (
    <Card className="">
      <CardHeader>
        <CardTitle className="m-5 text-2xl">
          <FaArrowLeftLong
            onClick={() => navigate(-1)}
            className="cursor-pointer"
          />
        </CardTitle>
        {/* <CardAction>
          <Button className="p-6 text-2xl bg-cyan-800 cursor-pointer">
            save
          </Button>
        </CardAction> */}
      </CardHeader>

      <hr className="mx-5 m-5" />
      <form onSubmit={handleInvoiceSubmit}>
        {/* company info */}
        
        <CardContent className="grid gap-5">
          <h1 className="text-3xl font-semibold">Company Info:</h1>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center ">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Invoice Number.
            </label>
            <Input
              type="text"
              name="invoiceNumber"
              value={invoice.invoiceNumber}
              onChange={handleSubmit}
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-5"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4 min-w-[175px]">
              <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
                Company Logo
              </label>

              {logoPreview && (
                <div className="h-20 w-26 border rounded-lg overflow-hidden">
                  <img
                    src={logoPreview}
                    alt="Company Logo"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* File Input */}
            <Input
              type="file"
              accept="image/*"
              className="h-11 py-2 rounded-lg w-full sm:w-2/3"
              name="companyLogo"
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4 min-w-[175px]">
              <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
               Signature
              </label>

              {signPreview && (
                <div className="h-20 w-26 border rounded-lg overflow-hidden">
                  <img
                    src={signPreview}
                    alt="signature"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* File Input */}
            <Input
              type="file"
              accept="image/*"
              className="h-11 py-2 rounded-lg w-full sm:w-2/3"
              name="signature"
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Invoice Title.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-12"
              type="text"
              name="invoiceTitle"
              value={invoice.invoiceTitle}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Company Name.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-5"
              type="text"
              name="companyName"
              value={invoice.companyName}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Company Address.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3"
              type="text"
              name="companyAddress"
              value={invoice.companyAddress}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              GSTIN NO.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-20"
              type="text"
              name="gstIn"
              value={invoice.gstIn}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Phone NO.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-20"
              type="text"
              name="companyPhone"
              value={invoice.companyPhone}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Website Name.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-8"
              type="text"
              name="webName"
              value={invoice.webName}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Email.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-30"
              type="text"
              name="email"
              value={invoice.email}
              onChange={handleSubmit}
            />
          </div>
        </CardContent>

        <hr className="mx-5 m-5" />

        {/* customar info */}
        <CardContent className="grid gap-5">
          <h1 className="text-3xl font-semibold">Customer Address:</h1>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Date.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-26"
              type="date"
              name="date"
              value={invoice.date || ""}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Billed To.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-16"
              type="text"
              name="billed"
              value={invoice.billed}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Address.
            </label>
            <Textarea
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-18"
              type="text"
              name="customerAddress"
              value={invoice.customerAddress}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Phone No.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-16"
              type="text"
              name="customerPhone"
              value={invoice.customerPhone}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              GST NO.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3  mx-20"
              type="text"
              name="gst"
              value={invoice.gst}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Place of Supply.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-1"
              type="text"
              name="placeSupply"
              value={invoice.placeSupply}
              onChange={handleSubmit}
            />
          </div>
        </CardContent>

        <hr className="mx-5 m-5" />

        {/* bank details */}
        <CardContent className="grid gap-5">
          <h1 className="text-3xl font-semibold">Bank Details:</h1>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Bank Name.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-6"
              type="text"
              name="bankName"
              value={invoice.bankName}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Name.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-20"
              type="text"
              name="name"
              value={invoice.name}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Branch Name.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-1"
              type="text"
              name="branchName"
              value={invoice.branchName}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              Account No.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-5"
              type="text"
              name="accountNumber"
              value={invoice.accountNumber}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              IFSC Code.
            </label>
            <Input
              placeholder="Enter invoice number"
              className="h-11 px-4 rounded-lg w-full sm:w-2/3 mx-8"
              type="text"
              name="ifscCode"
              value={invoice.ifscCode}
              onChange={handleSubmit}
            />
          </div>

          <div className="flex flex-col space-y-2 sm:flex-row sm:gap-3 sm:items-center">
            <label className="font-bold text-xl text-gray-700 whitespace-nowrap">
              A/C Type.
            </label>
            <Select
              value={invoice.accountType}
              onValueChange={(value) =>
                setInvoice((prev) => ({
                  ...prev,
                  accountType: value,
                }))
              }
            >
              <SelectTrigger className=" p-5 rounded-lg w-full sm:w-2/3 mx-10">
                <SelectValue placeholder="Select Account" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="">Select Account</SelectItem>
                  <SelectItem value="current">Current</SelectItem>
                  <SelectItem value="saving">Saving</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardContent>

        <hr className="mx-5 m-5" />

        {/* items */}
        <CardContent>
          <ItemsSection
            items={invoice.items}
            invoice={invoice}
            setInvoice={setInvoice}
          />
        </CardContent>

        <hr className="mx-5 m-5" />

{/* // gst */}
        <CardContent className="grid gap-5">
          <div className="flex gap-4 items-center">
            <h1>CGST(%)</h1>
            <Input
              className="p-5"
              placeholder="Enter CGST (%)"
              type="number"
              name="cgstPercentage"
              value={invoice.cgstPercentage}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  cgstPercentage: e.target.value,
                }))
              }
            />
            <Input
              className="p-5"
              placeholder="CGST Price"
              type="text"
              value={invoice?.cgstPrice}
              readOnly
            />
          </div>

          <div className="flex gap-4 items-center">
            <h1>SGST(%)</h1>
            <Input
              className="p-5"
              placeholder="Enter SGST (%)"
              type="number"
              name="sgstPercentage"
              value={invoice.sgstPercentage}
              onChange={(e) =>
                setInvoice((prev) => ({
                  ...prev,
                  sgstPercentage: e.target.value,
                }))
              }
            />
            <Input
              className="p-5"
              placeholder="Enter SGST Price"
              type="text"
              name="sgstPrice"
              value={invoice.sgstPrice}
              readOnly
            />
          </div>

          <div className="flex gap-5 items-center">
            <h1>Amount Chargeable (in words)</h1>
            <Input
              placeholder="Amount in words"
              className="p-5"
              type="text"
              name="amountWord"
              value={invoice.amountWord}
              readOnly
            />
          </div>
        </CardContent>

        <hr className="mx-5 m-4" />

        <CardContent>
          <div className="grid gap-2">
            <h1 className="text-xl font-semibold">Terms & Conditions:-</h1>
            <Textarea
              className="h-25"
              placeholder="Write Terms & Conditions..."
              type="text"
              name="term"
              value={invoice.term}
              onChange={handleSubmit}
            />
          </div>
        </CardContent>

        <Button
          type="submit"
          disabled={isLoading}
          className="p-5 cursor-pointer bg-amber-600 hover:bg-amber-700 flex items-center justify-center gap-2 disabled:opacity-60 m-5"
        >
          {isLoading && (
            <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}

          {isLoading
            ? id
              ? "Updating..."
              : "Adding..."
            : id
            ? "Update Invoice"
            : "Add Invoice"}
        </Button>
      </form>
    </Card>
  );
};

export default AddInvoice;
