import { PRODUCT_API } from "@/lib/constant";
import { setProducts } from "@/redux/productsSlice";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const useFetchProducts = () => {
  const dispatch = useDispatch();
  const { isAuthReady } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${PRODUCT_API}/all_product`,{withCredentials:true});
      dispatch(setProducts(res?.data?.data || []));

      console.log("sab product", res?.data?.data?.length);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Data Fetching error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthReady) return;
    fetchProducts();
  }, [isAuthReady]);

  return { loading };
};
export default useFetchProducts;
