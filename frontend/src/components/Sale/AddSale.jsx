import { useDispatch, useSelector } from "react-redux";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { IoArrowBack } from "react-icons/io5";
import { FaSpinner } from "react-icons/fa";
import { Check, ChevronsUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { SALE_API } from "@/lib/constant";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { updateProductStock } from "@/redux/productsSlice";

const AddSale = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  console.log("dekho id ko", id);

  const [open, setOpen] = useState(false);
  const [openProduct, setOpenProduct] = useState(false);
  const [loading, setLoading] = useState(false);
  const { categories } = useSelector((store) => store.categories);
  const { products } = useSelector((store) => store.products);

  const [info, setInfo] = useState({
    categoryId: "",
    choosePrice: "",
    productId: "",
    buyPrice: "",
    salePrice: "",
    method: "",
    quantity: "",
  });

  const selectedCategory = categories.find(
    (cat) => cat._id === info.categoryId
  );
  
  const selectedProducts = products.find((p) => p._id === info.productId);

  const filteredProducts = info.categoryId
    ? products.filter(
        (product) =>
          product.category?._id === info.categoryId ||
          product.category === info.categoryId
      )
    : products;

  const handleCategoryChange = (id) => {
    setInfo((prev) => ({
      ...prev,
      categoryId: id,
    }));
  };
  const handlePaymentChange = (value) => {
    setInfo((prev) => ({
      ...prev,
      method: value,
    }));
  };

  const handleProductChange = (product) => {
    setInfo((prev) => ({
      ...prev,
      productId: product._id,
      buyPrice: product.price,
      salePrice: product.sale,
      choosePrice: product.sale,
    }));
  };

  const handleInfo = (e) => {
    const { name, value } = e.target;
    setInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // create sale and update sale
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = id
        ? await axios.put(`${SALE_API}/update/${id}`, info, {
            withCredentials: true,
          })
        : await axios.post(`${SALE_API}/create`, info, {
            withCredentials: true,
          });
      toast.success(res?.data?.message || "Sale Successfully...");
      dispatch(
        updateProductStock({
          productId: res.data.productId,
          remainingStock: res.data.remainingStock,
        })
      );
      navigate(-1);
    } catch (error) {
      console.log("error dekoho", error);
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSingleSale = async () => {
    try {
      const res = await axios.get(`${SALE_API}/single-sale/${id}`,{withCredentials:true});
      const singleSale = res?.data?.data;

      setInfo({
        categoryId: singleSale.categoryId?._id || "",
        productId: singleSale.productId?._id || "",
        buyPrice: singleSale.buyPrice || "",
        salePrice: singleSale.salePrice || "",
        choosePrice: singleSale.choosePrice || "",
        quantity: singleSale.quantity || "",
        method: singleSale.method || "",
      });
    } catch (error) {
      console.log("error id", error);
      toast.error(error.response?.data?.message);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSingleSale();
    }
  }, [id]);

  return (
    <Card>
      <CardHeader>
        <CardTitle
          className="text-3xl cursor-pointer"
          onClick={() => navigate(-1)}
        >
          <IoArrowBack />
        </CardTitle>
        <CardDescription className="text-xl">New Sale</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col space-y-4">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              <div className="flex flex-col space-y-1">
                <Label>Category</Label>
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between p-5"
                    >
                      {selectedCategory?.name || "Select Category"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="w-full p-0">
                    <Command className="w-full sm:w-90 lg:w-120 ">
                      <CommandInput placeholder="Search category..." />
                      <CommandEmpty>No category found.</CommandEmpty>

                      <CommandGroup>
                        {categories.map((category) => (
                          <CommandItem
                            key={category._id}
                            value={category.name}
                            onSelect={() => {
                              handleCategoryChange(category._id);
                              setOpen(false);
                            }}
                          >
                            {category.name}
                            {info.categoryId === category._id && (
                              <Check className="ml-auto h-4 w-4" />
                            )}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex flex-col space-y-1">
                <Label>Product</Label>
                <Popover open={openProduct} onOpenChange={setOpenProduct}>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      role="combobox"
                      className="w-full justify-between p-5"
                    >
                      {selectedProducts?.productname || "Select Product"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>

                  {/* 👇 width yahin control karo */}
                  <PopoverContent className="w-full p-0">
                    <Command className="w-full sm:w-90 lg:w-120 ">
                      <CommandInput placeholder="Search product..." />
                      <CommandEmpty>No product found.</CommandEmpty>

                      <CommandList className="w-full">
                        <CommandGroup className="w-full">
                          {filteredProducts.map((product) => (
                            <CommandItem
                              key={product._id}
                              value={product.productname}
                              onSelect={() => {
                                handleProductChange(product);
                                setOpenProduct(false);
                              }}
                              className="w-full"
                            >
                              {product.productname && (
                                <div className="flex justify-between w-full border p-2 rounded-xl cursor-pointer">
                                  <div>
                                    <h2 className="text-lg font-semibold text-gray-800">
                                      {product.productname}
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                      Available Quantity
                                    </p>
                                  </div>

                                  <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 text-green-700 font-bold">
                                    {product.stock}
                                  </div>
                                </div>
                              )}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col space-y-1">
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  placeholder="Enter Quantity *"
                  className="p-5"
                  name="quantity"
                  value={info.quantity}
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-1">
                <Label>Sale Price (per unit) *</Label>
                <Input
                  type="number"
                  min={0}
                  step={1}
                  name="choosePrice"
                  value={info.choosePrice}
                  onChange={(e) =>
                    setInfo({ ...info, choosePrice: e.target.value })
                  }
                  placeholder="Enter Quantity *"
                  className="p-5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col space-y-1">
                <Label>Buy Price</Label>
                <Input
                  className="p-5 bg-gray-200"
                  name="buyPrice"
                  value={info.buyPrice}
                  onChange={handleInfo}
                  readOnly
                />
              </div>
              <div className="flex flex-col space-y-1">
                <Label>Sale Price</Label>
                <Input
                  className="p-5 bg-gray-200"
                  name="buyPrice"
                  value={info.salePrice}
                  onChange={handleInfo}
                  readOnly
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col space-y-1">
                <Label>Profit Margin (%)</Label>
                <Input
                  className="p-5 bg-gray-200"
                  value={
                    selectedProducts && info.choosePrice
                      ? `${Math.floor(
                          ((Number(info.choosePrice) - selectedProducts.price) /
                            selectedProducts.price) *
                            100
                        )} %`
                      : ""
                  }
                  readOnly
                />
              </div>
              <div className="flex flex-col space-y-1">
                <Label>Payment Type</Label>
                <Select value={info.method} onValueChange={handlePaymentChange}>
                  <SelectTrigger className="w-full p-5">
                    <SelectValue placeholder="Select Payment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Payment Method</SelectLabel>
                      <SelectItem value="upi" className="cursor-pointer">
                        Upi
                      </SelectItem>
                      <SelectItem value="cash" className="cursor-pointer">
                        Cash
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className={`w-fit p-6 cursor-pointer bg-blue-600 hover:bg-blue-400 
                  transition-all text-xl flex items-center gap-2
                 ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
            >
              {loading && <FaSpinner className="animate-spin" />}
              {loading
                ? id
                  ? "Updating..."
                  : "Saving..."
                : id
                ? "Update Sale"
                : "Record Sale"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddSale;
