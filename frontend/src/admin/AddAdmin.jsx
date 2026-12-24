import { ADMIN_API } from "@/lib/constant";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";

const AddAdmin = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "ADMINISTRATOR", // default
    status: "ACTIVE",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async(e) => {
    e.preventDefault();
    console.log("form", form);
    try {
      const res = id ?
      await axios.put(`${ADMIN_API}/update/${id}`,form,{withCredentials:true})
      : await axios.post(`${ADMIN_API}/create`,form,{withCredentials:true})
      toast.success(res?.data?.message)
      navigate(-1)
    } catch (error) {
      toast.error(error?.response?.data?.message)
    }
  };

  const fetchSingleAdmin = async (id) => {
    try {
      const res = await axios.get(`${ADMIN_API}/single/${id}`, {
        withCredentials: true,
      });
  
      console.log("Single Admin:", res?.data?.data);
      const data = res?.data?.data;
      setForm({
        name: data?.name || "",
        email: data?.email || "",
        password: "", 
        role: data?.role || "ADMINISTRATOR",
        status: data?.status || "ACTIVE",
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  useEffect(() => {
    if (!id) return; 
    fetchSingleAdmin(id);
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-md">

        {/* HEADER */}
        <div className="flex items-center gap-3 px-6 py-4 border-b">
          <FaArrowLeftLong
            onClick={() => navigate(-1)}
            className="text-xl cursor-pointer text-gray-600 hover:text-black"
          />
          <h2 className="text-xl font-semibold text-gray-800">
            Create Administrator / Admin
          </h2>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {/* NAME */}
          <div>
            <label className="text-sm font-medium text-gray-600">Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter full name"
              className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="text-sm font-medium text-gray-600">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email address"
              className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-sm font-medium text-gray-600">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="w-full mt-1 px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              required={!id}  
            />
          </div>

          {/* ROLE */}
          <div>
            <label className="text-sm font-medium text-gray-600">Role</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full mt-1 px-3 py-2 border rounded-md bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="ADMINISTRATOR">Administrator</option>
              <option value="ADMIN">Admin </option>
            </select>
          </div>

          {/* STATUS */}
          <div>
            <label className="text-sm font-medium text-gray-600">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full mt-1 px-3 py-2 border rounded-md bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {/* SUBMIT */}
          <div className="md:col-span-2 flex justify-end pt-4">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
             {isEdit ? "Update User" : "Create User"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddAdmin;