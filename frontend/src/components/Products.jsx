import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "./ui/textarea";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { PRODUCT_API } from "@/lib/constant";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

const Products = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories } = useSelector((store) => store.categories);
  const { variant } = useSelector((store) => store.variant);
  console.log("variant", variant);

  const [info, setInfo] = useState({
    productname: "",
    sku: "",
    price: 0,
    sale: 0,
    stock: 0,
    category: "",
    productImage: null,
    description: "",
    brand: "",
    size: "",
    color: "",
  });
  const [isLoading, setIsLoading] = useState(false);


  // set value here
  const handleInfo = (e) => {
    const { name, value, files } = e.target;
    setInfo((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };
  // set selected value
  const handleCategoryChange = (value) => {
    setInfo((prev) => ({
      ...prev,
      category: value,
    }));
  };
  const selectedCategory = categories.find((cat) => cat._id === info.category);

  //Api calls product Add and update
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("productname", info.productname);
    formData.append("sku", info.sku);
    formData.append("price", info.price);
    formData.append("sale", info.sale);
    formData.append("stock", info.stock);
    formData.append("category", info.category);
    formData.append("description", info.description);
    formData.append("brand",info.brand);
    formData.append("size",info.size);
    formData.append("color",info.color)
    if (info.productImage) {
      formData.append("productImage", info.productImage);
    }
    try {
      setIsLoading(true);
      const res = id
        ? await axios.put(`${PRODUCT_API}/update/${id}`, formData,{withCredentials:true})
        : await await axios.post(`${PRODUCT_API}/create/product`, formData,{withCredentials:true});

      toast.success(res.data?.message);
      if (!id) {
        setInfo({
          productname: "",
          sku: "",
          price: 0,
          sale: 0,
          stock: 0,
          category: "",
          productImage: null,
          description: "",
        });
      }
      if (id) {
        navigate("/product");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "product not created");
    } finally {
      setIsLoading(false);
    }
  };

  // handle clear Button
  const handleClear = () => {
    setInfo({
      productname: "",
      sku: "",
      price: 0,
      stock: 0,
      category: "",
      productImage: null,
      description: "",
    });
  };

  useEffect(() => {
    if (id) {
      fetchSingleProduct();
    }
  }, [id]);

  // single products
  const fetchSingleProduct = async () => {
    try {
      const res = await axios.get(`${PRODUCT_API}/singleProduct/${id}`,{withCredentials:true});

      const product = res.data.data;
       console.log("single product",product)
      setInfo({
        productname: product.productname,
        sku: product.sku,
        price: product.price,
        sale: product.sale,
        stock: product.stock,
        category: product.category?._id,
        productImage: null, // image dobara select hogi
        description: product.description,
        brand:product.brand,
        size:product.size,
        color:product.color
      });
    } catch (error) {
      console.log("fetching error",error)
      toast.error("Failed to fetch product");
    }
  };

  return (
    <Card className="w-full mb-10  ">
      <CardHeader className="mt-10 m-4 flex flex-col space-y-2 sm:flex-row sm:justify-between">
        <div className="flex flex-col space-y-1.5">
          <CardTitle className="text-2xl font-semibold">
            Add Inventory
          </CardTitle>
          <CardDescription className="text-xl text-black">
            Manage your inventory items
          </CardDescription>
        </div>

        <CardAction>
          <Button
            className="bg-red-400 p-5 hover:bg-red-600 cursor-pointer"
            onClick={() => navigate(-1)}
          >
            Go To Inventory List
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="border-t-2 p-4 flex flex-col space-y-2 ">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-6">
            
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="name" className="text-xl">
                  Product Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter Product Name"
                  required
                  className="p-5"
                  name="productname"
                  value={info.productname}
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="sku" className="text-xl">
                  BAR CODE
                </Label>
                <Input
                  id="SKU"
                  type="text"
                  placeholder="Bar Code"
                  className="p-5"
                  value={info.sku}
                  name="sku"
                  onChange={handleInfo}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="price" className="text-xl">
                  Buy Price
                </Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="0.00"
                  min="0"
                  required
                  className="p-5"
                  value={info.price}
                  name="price"
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="sale" className="text-xl">
                  Sale Price
                </Label>
                <Input
                  id="sale"
                  type="number"
                  placeholder="0"
                  min="0"
                  required
                  className="p-5"
                  value={info.sale}
                  name="sale"
                  onChange={handleInfo}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="grid gap-2">
                <Label htmlFor="Category" className="text-xl">
                  Category
                </Label>
                <Select
                  value={info.category}
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger className="w-full p-5">
                    <SelectValue placeholder="Select Category">
                      {selectedCategory?.name}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    <SelectGroup>
                      {categories.map((category) => (
                        <SelectItem
                          key={category._id}
                          value={category._id} // ✅ ID
                        >
                          {category.name} {/* 👈 name shown in list */}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="stock" className="text-xl">
                  Stock Quantity
                </Label>
                <Input
                  id="stock"
                  type="number"
                  placeholder="0"
                  min="0"
                  required
                  className="p-5"
                  value={info.stock}
                  name="stock"
                  onChange={handleInfo}
                />
              </div>
            </div>

            {/* Variant */}
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">

              {/* <div className="grid gap-2">
                <Label className="text-xl">Brand*</Label>

                <Select
                  value={info.brand}
                  onValueChange={(value) =>
                    setInfo((prev) => ({
                      ...prev,
                      brand: value, // ✅ brand set
                    }))
                  }
                >
                  <SelectTrigger className="w-full p-5">
                    <SelectValue placeholder="Select Brand" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectGroup>
                      {variant?.map((item) => (
                        <SelectItem key={item._id} value={item.brand}>
                          {item.brand}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div> */}

              <div className="grid gap-2">
                <Label htmlFor="variant" className="text-xl">
                  Size*
                </Label>
                
                <Select
                  value={info.size}
                  onValueChange={(value) =>
                    setInfo((prev) => ({
                      ...prev,
                      size: value, // ✅ size set
                    }))
                  }
                >
                  <SelectTrigger className="w-full p-5">
                    <SelectValue placeholder="Select Category">
                      {/* {selectedCategory?.name} */}
                    </SelectValue>
                  </SelectTrigger>

                  <SelectContent>
                    <SelectGroup>
                      {variant?.map((item) => (
                        <SelectItem
                          key={item._id}
                          value={item.size} // ✅ ID
                        >
                          {item.size} {/* 👈 name shown in list */}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

              </div>
            </div>

           

            <div className="grid gap-2">
              <Label htmlFor="image" className="text-xl">
                Image
              </Label>
              <input
                type="file"
                className="border-2 p-3 cursor-pointer"
                name="productImage"
                accept="image/*"
                onChange={handleInfo}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description" className="text-xl">
                Description
              </Label>
              <Textarea
                className="h-30"
                placeholder="Enter Product Description"
                value={info.description}
                name="description"
                onChange={handleInfo}
              />
            </div>

            <div className="flex flex-col space-y-2 sm:flex-row sm:gap-2">
              <Button
                type="submit"
                disabled={isLoading}
                className="p-5 cursor-pointer bg-amber-600 hover:bg-amber-700 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isLoading && (
                  <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}

                {isLoading
                  ? id
                    ? "Updating..."
                    : "Adding..."
                  : id
                  ? "Update Product"
                  : "Add Product"}
              </Button>

              {!id && (
                <Button
                  className="p-5 cursor-pointer bg-gray-600 hover:bg-gray-700 "
                  onClick={handleClear}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default Products;
