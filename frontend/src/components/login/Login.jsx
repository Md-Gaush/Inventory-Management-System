import { ADMIN_API, USER_API } from "@/lib/constant";
import { setUser } from "@/redux/isAuthSlice";
import axios from "axios";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${ADMIN_API}/login`,
        formData,
        { withCredentials: true }
      );
  
      const user = res?.data?.data;
      dispatch(setUser(user));
      toast.success(res.data.message);
  console.log("login hua hai",res.data)
      // ✅ DIRECT REDIRECT (NO HOME REDIRECT)
      if (user.role === "ADMINISTRATOR") {
        navigate("/administrator");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.log("login error",error.message)
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-600 px-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Side (Hidden on mobile) */}
        <div className="hidden md:flex flex-col justify-center bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-10">
          <h2 className="text-3xl font-bold mb-4">Welcome Back 👋</h2>
          <p className="text-indigo-100 text-lg">
            Login to access your dashboard and manage everything in one place.
          </p>
        </div>

        {/* Right Side (Form) */}
        <div className="p-6 sm:p-8 md:p-10">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Login to Your Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
                className="mt-1 w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="mt-1 w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Role */}
            {/* <div>
              <label className="block text-sm font-medium text-gray-700">
                Login As
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="mt-1 w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
              </select>
            </div> */}

            {/* Button */}
            <button
              type="submit"
              className="w-full bg-indigo-500 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-all duration-200 cursor-pointer"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
