import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { SALE_API } from "@/lib/constant";
import { clearFilterSales, setFilterSales } from "@/redux/filteredSlice";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const YearMonthFilter = () => {
  const { isFilterApplied } = useSelector((store) => store.filter);
  const dispatch = useDispatch();

  const currentYear = new Date().getFullYear();

  // 🔹 last 10 years (dynamic)
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // 🔹 months dynamic (JS)
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(0, i).toLocaleString("default", { month: "long" })
  );

  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");

  const handleFilter = async () => {
    if (!year || !month) {
      toast.error("Please select both year and month");
      return; // ⛔ yahin function stop
    }

    try {
      const res = await axios.get(
        `${SALE_API}/report?year=${year}&month=${month}`,{withCredentials:true}
      );

      dispatch(setFilterSales(res?.data?.sales));
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };
  
  useEffect(() => {
    dispatch(clearFilterSales());
  }, []);
  return (
    <Card>
      <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-5 p-5">
        {/* Year */}
        <div className="grid space-y-1">
          <Label>Year</Label>
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setMonth("");
            }}
            className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Month */}
        <div className="grid space-y-1">
          <Label>Month</Label>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            disabled={!year}
            className="border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
          >
            <option value="">Select Month</option>
            {months.map((m, index) => (
              <option key={index} value={index + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Button */}
        <button
          onClick={handleFilter}
          disabled={!year || !month}
          className={`transition flex items-center justify-center text-white text-lg rounded-xl
    ${
      !year || !month
        ? "bg-gray-400 cursor-not-allowed"
        : isFilterApplied
        ? "bg-green-500 hover:bg-green-600"
        : "bg-indigo-600 hover:bg-indigo-700"
    }
  `}
        >
          {isFilterApplied ? "Show Result" : "Filter"}
        </button>
      </CardContent>
    </Card>
  );
};

export default YearMonthFilter;
