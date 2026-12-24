import React, { useEffect, useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useNavigate, useParams } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Textarea } from "../ui/textarea";
import toast from "react-hot-toast";
import axios from "axios";
import { CATEGORY_API } from "@/lib/constant";
import useFetchCategory from "@/hook/useFetchCategory";

const AddCategory = () => {
  const { fetchCategory } = useFetchCategory();
  const navigate = useNavigate();
   const {id} = useParams()
   const [isLoading,setIsLoading] = useState(false)
  const [info, setInfo] = useState({
    name: "",
    status: true,
    parentCategory: "",
    categoryImage: null,
    description: "",
  });

  // set selected value
  const handleCategoryChange = (value) => {
    setInfo((prev) => ({
      ...prev,
      parentCategory: value,
    }));
  };

  // handle info
  const handleInfo = (e) => {
    const { name, value, files } = e.target;
    setInfo((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // Api call For create Category And Update
  const handleSubmit = async(e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name",info.name);
    formData.append("status",info.status)
    formData.append("parentCategory",info.parentCategory)
    formData.append("description",info.description)
    if(info.categoryImage){
      formData.append("categoryImage",info.categoryImage)
    }
    try {
      setIsLoading(true)
      const res = id ? 
       await axios.patch(`${CATEGORY_API}/update/${id}`,formData,{withCredentials:true})
      : await axios.post(`${CATEGORY_API}/create`,formData,{withCredentials:true})
      toast.success(res?.data?.message || "Category Created Successfully..")
      await fetchCategory();
      if(id){
        
        navigate('/category/all-category')
      }
    } catch (error) {
      console.log(error)
      toast.error(error.response?.data?.message || "Category not created..");
    }finally{
      setIsLoading(false)
    }
  };

  useEffect(() => {
    if (id) {
      fetchSingleCategory();
    }
  }, [id]);

  const fetchSingleCategory = async() =>{
    try {
      const res = await axios.get(`${CATEGORY_API}/getSingle/${id}`,{withCredentials:true})
        console.log("single data ",res?.data?.data)
        const category = res?.data?.data
        setInfo({
          name: category.name,
          status:category.status,
          parentCategory:category.parentCategory,
          categoryImage :null,
          description:category.description
        })
    } catch (error) {
       console.log(error)
       toast.error(error.response.data.message)
    }
  }

  return (
    <Card className="w-full mb-10  ">
      <CardHeader className="mt-10 m-4 flex flex-col space-y-2 sm:flex-row sm:justify-between">
        <div className="flex flex-col space-y-1.5">
          <CardTitle className="text-2xl font-semibold" 
          
          >Add Category</CardTitle>
        </div>

        <CardAction>
          <Button
            className="bg-red-400 p-5 hover:bg-red-600 cursor-pointer"
            onClick={() => navigate("/category/all-category")}
          >
            Go To Category List
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="border-t-2 p-4 flex flex-col space-y-2 ">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="name" className="text-xl">
                  Category Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter Category Name"
                  required
                  className="p-5"
                  name="name"
                  value={info.name}
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="parents" className="text-xl mb-1">
                  Parents Category{" "}
                </Label>
                <Select
                  value={info.parentCategory}
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger className="w-full p-5">
                    <SelectValue placeholder="Select parentCategory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="">Select Category</SelectItem>
                      <SelectItem value="Readymade">Readymade</SelectItem>
                      <SelectItem value="Kurti">Kurti</SelectItem>
                      <SelectItem value="Suit Piece">Suit Piece</SelectItem>
                      <SelectItem value="Old Item">Old Item</SelectItem>
                      <SelectItem value="Nighty">Nighty</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="image" className="text-xl">
                  Category Image
                </Label>
                <input
                  id="name"
                  type="file"
                  name="categoryImage"
                  className="p-3 border rounded-xl"
                  accept="image/*"
                  onChange={handleInfo}
                />
              </div>
            </div>

            <div className="grid gap-4 w-full ">
              <div className="flex flex-col space-y-2 w-full">
                <Label htmlFor="Description" className="text-xl">
                  Description
                </Label>
                <Textarea
                  className="w-full h-35"
                  placeholder="write here..."
                  value={info.description}
                  name="description"
                  onChange={handleInfo}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="sku" className="text-xl mb-1">
                  Status
                </Label>
                <RadioGroup
                  value={info.status ? "true" : "false"}
                  onValueChange={(val) =>
                    setInfo((prev) => ({ ...prev, status: val === "true" }))
                  }
                  className="flex gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="true" id="active" />
                    <Label htmlFor="active">Active</Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="false" id="inactive" />
                    <Label htmlFor="inactive">In-Active</Label>
                  </div>
                </RadioGroup>
              </div>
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

              {isLoading ? id ? "Updating...": "Adding..."
                          : id ? "Update Category" : "Add Category"}
               </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddCategory;
