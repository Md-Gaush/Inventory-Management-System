import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { VARIANT_API } from "@/lib/constant";
import toast from "react-hot-toast";
import useFetchVariant from "@/hook/useFetchVariant";
import { IoArrowBack } from "react-icons/io5";

const AddVariant = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const {fetchVariant} = useFetchVariant();

  const [formData, setFormData] = useState({
    size: "",
    brand: "",
    color: "",
    status: true,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // create and update 
  const handleSubmit = async(e) => {
    e.preventDefault();
    console.log("Variant Payload:", formData);
    try {
      const res = id ?
       await axios.patch(`${VARIANT_API}/update/${id}`,formData,{withCredentials:true})
      :await axios.post(`${VARIANT_API}/create`,formData,{withCredentials:true}) 
      toast.success(res?.data?.message)
      if(id){
        navigate(-1)
      }
      setFormData({
        size: "",
        brand: "",
        color: "",
        status: true,
      });
     if(id){
      fetchVariant() 
     }
    } catch (error) {
      console.log("error",error)
      toast.error(error?.response?.data?.message || "update error")
    }

  };

  const fetchSingleVariant = async () => {
    try {
      const res = await axios.get(`${VARIANT_API}/single-variant/${id}`,{withCredentials:true});

      setFormData({
        size: res.data.data.size || "",
        brand: res.data.data.brand || "",
        color: res.data.data.color || "",
        status: res.data.data.status ?? true,
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load variant");
    }
  };

useEffect(()=>{
  if(id){
    fetchSingleVariant()
  }
},[id])


  return (
    <div className="max-w-5xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle className='grid gap-1'>
          <IoArrowBack 
          className="text-4xl cursor-pointer" 
          onClick={()=>navigate(-1)}
          />
           
            <p className="text-2xl">Add Variant</p>
          </CardTitle>
        </CardHeader>

        <CardContent>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Size */}
            <div className="grid gap-4">
              <Label htmlFor="size">Size</Label>
              <Input
                id="size"
                name="size"
                placeholder="M / L / XL"
                value={formData.size}
                onChange={handleChange}
                className="p-5"
              />
            </div>

            {/* Brand */}
            {/* <div className="grid gap-1">
              <Label htmlFor="brand">Brand</Label>
              <Input
                id="brand"
                name="brand"
                placeholder="Nike / Puma"
                value={formData.brand}
                onChange={handleChange}
                className="p-5"
              />
            </div> */}

            {/* Color */}
            {/* <div className="grid gap-1">
              <Label htmlFor="color">Color</Label>
              <Input
                id="color"
                name="color"
                placeholder="Red / Black"
                value={formData.color}
                onChange={handleChange}
                className="p-5"
              />
            </div> */}

            {/* Status */}
            <div className="grid gap-2">
              <Label>Status</Label>

              <div className="flex items-center gap-6">
                {/* Active */}
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="active"
                    checked={formData.status === true}
                    onCheckedChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        status: true,
                      }))
                    }
                  />
                  <Label htmlFor="active">Active</Label>
                </div>

                {/* Inactive */}
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="inactive"
                    checked={formData.status === false}
                    onCheckedChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        status: false,
                      }))
                    }
                  />
                  <Label htmlFor="inactive">Inactive</Label>
                </div>

              </div>
            </div>

            {/* Submit */}
            <div className="md:col-span-2">
              <Button type="submit" className="w-full p-5 cursor-pointer">
                Save Variant
              </Button>
            </div>

          </form>

        </CardContent>
      </Card>
    </div>
  );
};

export default AddVariant;