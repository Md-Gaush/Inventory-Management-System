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
import { EMPLOYEE_API, USER_API } from "@/lib/constant";
import { Checkbox } from "../ui/checkbox";

const Add = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const [info, setInfo] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    password: "",
    cpass: "",
    permissions: {
      dashboard: false,
      category: false,
      product: false,
      sale: false,
      management: false,
      report: false,
      variant:false,
      invoice:false,
      billinvoice:false,
      newbill:false
    },
  });

  // set selected value
  const handleCategoryChange = (value) => {
    setInfo((prev) => ({
      ...prev,
      role: value,
    }));
  };
  const handleInfo = (e) => {
    const { name, value } = e.target;

    setInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handle permission
  const handlePermissionChange = (key) => {
    setInfo((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key],
      },
    }));
  };

  // api created and updated
  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    console.log("user info", info);
    if (info.password !== info.cpass) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      setIsLoading(true);
      const res = id
        ? await axios.put(`${EMPLOYEE_API}/update/${id}`, info,  { withCredentials: true } )
        : await axios.post(`${EMPLOYEE_API}/create`, info,  { withCredentials: true } );
      toast.success(res?.data?.message);
      navigate("/management");
    } catch (error) {
      console.log("error",error)
      toast.error(error.response?.data?.message || "Employee Create Error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchSingleUser();
    }
  }, [id]);

  const fetchSingleUser = async () => {
    try {
      const res = await axios.get(`${EMPLOYEE_API}/${id}`,{withCredentials:true});
      const user = res?.data?.data;
      setInfo({
        name: user?.name,
        email: user?.email,
        phone: user?.phone,
        role: user?.role || "",
        password: "",
        cpass: "",
        permissions: user?.permissions || {},
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "User Not Found..");
    }
  };

  return (
    <Card className="w-full mb-10  ">
      <CardHeader className="mt-10 m-4 flex flex-col space-y-2 sm:flex-row sm:justify-between">
        <div className="flex flex-col space-y-1.5">
          <CardTitle className="text-2xl font-semibold">Add User</CardTitle>
        </div>

        <CardAction>
          <Button
            className="bg-red-400 p-5 hover:bg-red-600 cursor-pointer"
            onClick={() => navigate(-1)}
          >
            Go To User List
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="border-t-2 p-4 flex flex-col space-y-2 ">
        <form onSubmit={handleInfoSubmit}>
          <div className="flex flex-col gap-6">

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="name" className="text-xl">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter Category Name"
                  required
                  className="p-5"
                  value={info.name}
                  name="name"
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="email" className="text-xl">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="xyz@gmail.com"
                  required
                  className="p-5"
                  value={info.email}
                  name="email"
                  onChange={handleInfo}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="number" className="text-xl">
                  Phone Number
                </Label>
                <Input
                  id="number"
                  type="tel"
                  placeholder="Enter phone number"
                  className="p-5"
                  value={info.phone}
                  name="phone"
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="role" className="text-xl">
                  Access Role:-
                </Label>
                <div className="grid grid-cols-1  sm:grid-cols-2 gap-3">
                  <div className="flex gap-1">
                    <Checkbox
                      id="dash"
                      checked={info.permissions.dashboard}
                      onCheckedChange={() =>
                        handlePermissionChange("dashboard")
                      }
                    />
                    <Label htmlFor="dash">Dashboard</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="cat"
                      checked={info.permissions.category}
                      onCheckedChange={() => handlePermissionChange("category")}
                    />
                    <Label htmlFor="cat">Category</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="variant"
                      checked={info.permissions.variant}
                      onCheckedChange={() => handlePermissionChange("variant")}
                    />
                    <Label htmlFor="variant">Variant</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="pro"
                      checked={info.permissions.product}
                      onCheckedChange={() => handlePermissionChange("product")}
                    />
                    <Label htmlFor="pro">Product</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="sale"
                      checked={info.permissions.sale}
                      onCheckedChange={() => handlePermissionChange("sale")}
                    />
                    <Label htmlFor="sale">Sale</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="mang"
                      checked={info.permissions.management}
                      onCheckedChange={() =>
                        handlePermissionChange("management")
                      }
                    />
                    <Label htmlFor="mang">Management</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="report"
                      checked={info.permissions.report}
                      onCheckedChange={() => handlePermissionChange("report")}
                    />
                    <Label htmlFor="report">Report</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="invoice"
                      checked={info.permissions.invoice}
                      onCheckedChange={() => handlePermissionChange("invoice")}
                    />
                    <Label htmlFor="invoice">Invoice</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="billinvoice"
                      checked={info.permissions.billinvoice}
                      onCheckedChange={() => handlePermissionChange("billinvoice")}
                    />
                    <Label htmlFor="billinvoice">billinvoice</Label>
                  </div>

                  <div className="flex gap-1">
                    <Checkbox
                      id="newbill"
                      checked={info.permissions.newbill}
                      onCheckedChange={() => handlePermissionChange("newbill")}
                    />
                    <Label htmlFor="billinvoice">New Bill</Label>
                  </div>

                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="password" className="text-xl">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter Password"
                  required={!id}
                  className="p-5"
                  value={info.password}
                  name="password"
                  onChange={handleInfo}
                />
              </div>

              <div className="flex flex-col space-y-2">
                <Label htmlFor="cpass" className="text-xl">
                  Confirm Password
                </Label>
                <Input
                  id="cpass"
                  type="password"
                  placeholder="Enter Your Confirm Password"
                  required={!id}
                  className="p-5"
                  value={info.cpass}
                  name="cpass"
                  onChange={handleInfo}
                />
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

                {isLoading
                  ? id
                    ? "Updating..."
                    : "Adding..."
                  : id
                  ? "Update User"
                  : "Add User"}
              </Button>
            </div>

          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default Add;
