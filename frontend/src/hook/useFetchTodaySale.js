import { SALE_API } from "@/lib/constant";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
axios.defaults.withCredentials = true;

const useFetchTodaySale = () => {
  const { isAuthReady } = useSelector((state) => state.auth);

  const [todaySale, setTodaySale] = useState(0);
  const [sales, setSales] = useState([]);
  const [weeklySale, setWeeklySale] = useState(null);
  const [weekRange, setWeekRange] = useState(null);
  const [monthlySale, setMonthlySale] = useState(null);
  const [monthInfo, setMonthInfo] = useState(null);
 
console.log("dekho today Sales",todaySale)

  const [loading, setLoading] = useState({
    today: false,
    sales: false,
    weekly: false,
    monthly: false,
  });

  const fetchTodaySale = async () => {
    try {
      setLoading((p) => ({ ...p, today: true }));
      const res = await axios.get(`${SALE_API}/today_sale`,{withCredentials:true});
      setTodaySale(res?.data?.totalQuantity || 0);
      console.log("dekho today sale",res?.data)
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch today sale");
    } finally {
      setLoading((p) => ({ ...p, today: false }));
    }
  };

  const fetchSales = async () => {
    try {
      setLoading((p) => ({ ...p, sales: true }));
      const res = await axios.get(`${SALE_API}/get_sale`,{withCredentials:true});
      setSales(res?.data?.data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading((p) => ({ ...p, sales: false }));
    }
  };

  const fetchWeeklySale = async () => {
    try {
      setLoading((p) => ({ ...p, weekly: true }));
      const res = await axios.get(`${SALE_API}/weekly-sale`,{withCredentials:true});
      setWeeklySale(res?.data?.data || null);
      setWeekRange(res?.data?.week || null);
      console.log("weakly sale",res?.data?.data)
      console.log("weakly range",res?.data?.week )
    } catch (error) {
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading((p) => ({ ...p, weekly: false }));
    }
  };

  const fetchMonthlySale = async () => {
    try {
      setLoading((p) => ({ ...p, monthly: true }));
      const res = await axios.get(`${SALE_API}/monthly-sale`,{withCredentials:true});
      setMonthlySale(res?.data?.data || null);
      setMonthInfo(res?.data?.month || null);
    } catch (error) {
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading((p) => ({ ...p, monthly: false }));
    }
  };

  useEffect(() => {
    if (!isAuthReady) return;

    Promise.all([
      fetchTodaySale(),
      fetchSales(),
      fetchWeeklySale(),
      fetchMonthlySale(),
    ]);
  }, [isAuthReady]);

  return {
    todaySale,
    sales,
    weeklySale,
    weekRange,
    monthlySale,
    monthInfo,
    loading,
    refetch: {
      today: fetchTodaySale,
      sales: fetchSales,
      weekly: fetchWeeklySale,
      monthly: fetchMonthlySale,
    },
  };
};

export default useFetchTodaySale;